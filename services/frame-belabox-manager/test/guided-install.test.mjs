import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { createHmac } from "node:crypto";
import { once } from "node:events";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import WebSocket from "ws";
import { agentOperation, GuidedInstall, inspectScript, readInspection } from "../dist/guidedInstall.js";

const shell = process.platform === "win32" ? path.join(process.env.ProgramFiles, "Git/bin/sh.exe") : "/bin/sh";
const root = fileURLToPath(new URL("..", import.meta.url));
const credentials = { device_id: "studio", host: "192.0.2.10", user: "user", password: "ssh-private", remember_ssh: true };
const jobs = "/belabox/api/pair/jobs";

test("device inspection distinguishes fresh installs, updates, repairs and unrecognized versions", () => {
  assert.equal(agentOperation(false, null, "0.9.1"), "install");
  assert.equal(agentOperation(true, "0.9.9", "0.10.0"), "update");
  assert.equal(agentOperation(true, "0.9.1", "0.9.1"), "repair");
  assert.equal(agentOperation(true, "1.0.0", "0.9.1"), "newer");
  assert.equal(agentOperation(true, "0.9.1-dev", "0.9.1"), "unknown");
  assert.throws(() => readInspection("frame-agent=missing", "0.9.1"));
});

test("the SSH inspection reads the installed version and ID without executing agent files", { skip: !fs.existsSync(shell) }, t => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "frame-inspection-"));
  t.after(() => fs.rmSync(temp, { recursive: true, force: true }));
  const dir = path.join(temp, ".frame-belabox-agent");
  fs.mkdirSync(dir);
  fs.writeFileSync(path.join(dir, "belabox-agent.mjs"), 'const VERSION = "0.7.1";\n');
  fs.writeFileSync(path.join(dir, "agent.env"), 'exit 1\nBELABOX_DEVICE_ID=studio\n');
  const result = spawnSync(shell, ["-s"], { input: 'HOME="$PWD"\n' + inspectScript, cwd: temp, encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(readInspection(result.stdout, "0.9.1"), { installed: true, installed_device_id: "studio",
    installed_version: "0.7.1", bundled_version: "0.9.1", operation: "update" });
});

test("only the connection check offers Continue, and Stop keeps finished steps", async () => {
  const job = new GuidedInstall("studio");
  const events = [];
  const done = job.run([
    { id: "core", label: "Core", async run(register) { register(async () => events.push("restore")); } },
    { id: "heartbeat", label: "Check connection", async run() { throw new Error("Not yet connected"); } },
    { id: "photo", label: "Photo", optional: true, async run() { events.push("photo"); job.act("stop"); return "Ready"; } },
    { id: "diagnostics", label: "Network", optional: true, async run() { events.push("unexpected"); } },
  ], () => assert.fail("stopped"), async () => events.push("cleanup"));
  await delay(0);
  assert.equal(job.status, "paused");
  assert.equal(job.act("skip"), false);
  assert.equal(job.act("continue"), true);
  assert.equal(job.act("continue"), false);
  await done;
  assert.equal(job.status, "stopped");
  assert.deepEqual(events, ["photo", "cleanup"]);
  assert.deepEqual(job.checklist.map(r => r.state), ["done", "skipped", "done", "skipped"]);
});

test("interrupted rollback can retry and never deletes the only backup on failure", async () => {
  for (const action of ["retry", "stop"]) {
    const job = new GuidedInstall("studio");
    let tries = 0;
    let cleaned = false;
    const done = job.run([{
      id: "core", label: "Core", async run(register) {
        register(async () => { if (!tries++) throw new Error("SSH disconnected"); });
        job.act("rollback");
      },
    }], () => assert.fail("cancelled"), async () => { cleaned = true; });
    await delay(0);
    assert.equal(job.view().recovering, true);
    assert.deepEqual(job.actions, ["retry", "stop"]);
    assert.equal(job.act(action), true);
    await done;
    assert.equal(cleaned, action === "retry");
    assert.equal(job.status, action === "retry" ? "rolled_back" : "error");
  }
});

test("stopping during the connection check does not report a successful connection", async () => {
  const job = new GuidedInstall("studio");
  await job.run([{ id: "heartbeat", label: "Connect", async run() { job.act("stop"); } }],
    () => assert.fail("stopped"), async () => {});
  assert.equal(job.checklist[0].state, "skipped");
});

async function server(t, ftp = false) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "frame-guided-"));
  const file = name => path.join(temp, name);
  const read = name => fs.readFileSync(file(name), "utf8");
  const listen = async service => {
    service.listen(0, "127.0.0.1");
    await once(service, "listening");
    return service.address().port;
  };
  const probe = http.createServer();
  const port = await listen(probe);
  await new Promise(resolve => probe.close(resolve));
  const photos = http.createServer((req, res) => res.end(JSON.stringify({ ok: !fs.existsSync(file("offline")) })));
  const local = "http://127.0.0.1:" + await listen(photos);
  const manager = spawn(process.execPath, ["--require", "./test/fixtures/installer-ssh.cjs", "dist/index.js"], {
    cwd: root, env: {
      ...process.env, PORT: String(port), DATA_ROOT: temp, FRAME_MODE: "HYBRID",
      BELABOX_CONTROL_PUBLIC_URL: "wss://example.test/belabox/control",
      BELABOX_FTP_TARGET_USERNAME: ftp ? "photo" : "", BELABOX_FTP_TARGET_PASSWORD: ftp ? "private-ftp" : "",
      BELABOX_FTP_TARGET_HOST: ftp ? "destination.test" : "", PHOTO_FTP_PASSIVE_HOST: "", PHOTO_FTP_USERNAME: "", PHOTO_FTP_PASSWORD: "",
      PORTAL_SERVICE_TOKEN: "test-service", BELABOX_SSH_CREDENTIAL_KEY: "test-key-long-enough-for-a-saved-login",
      PHOTO_UPLOAD_API_URL: local, PHOTO_PIPELINE_URL: local, STREAMS_API_URL: local, SLS_API_KEY: "",
    },
  });
  let errors = "";
  manager.stderr.on("data", chunk => errors += chunk);
  const sockets = [];
  t.after(async () => {
    for (const socket of sockets) socket.terminate();
    if (manager.exitCode === null) { const exit = once(manager, "exit"); manager.kill(); await exit; }
    photos.close();
    fs.rmSync(temp, { recursive: true, force: true });
  });
  const api = async (url, body, expected = 200) => {
    const response = await fetch("http://127.0.0.1:" + port + url, body ? {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    } : {});
    const data = await response.json();
    assert.equal(response.status, expected, JSON.stringify(data));
    return data;
  };
  for (let i = 0; ; i++) {
    try { await api(jobs); break; }
    catch (error) {
      if (manager.exitCode !== null || i > 100) throw new Error(errors || error.message);
      await delay(50);
    }
  }
  async function start(options) {
    const initial = await api(jobs, { ...credentials, guided: true, ...options }, 202);
    const url = jobs + "/" + initial.job_id;
    const act = (action, code) => api(url + "/action", { action }, code);
    const wait = async state => {
      for (let i = 0; ; i++) {
        const job = await api(url);
        if (job.status === state || job.checklist.some(r => r.id === state && r.state === "running")) return job;
        if (job.finished_at || i > 300) assert.fail(JSON.stringify(job) + errors);
        await delay(30);
      }
    };
    const connect = async () => {
      const job = await wait("heartbeat");
      const { control_secret } = JSON.parse(read("devices.json"))[0];
      const socket = new WebSocket("ws://127.0.0.1:" + port + "/belabox/control");
      sockets.push(socket);
      const { nonce } = JSON.parse((await once(socket, "message"))[0]);
      const proof = createHmac("sha256", control_secret).update(["frame-belabox-control-v1", "studio", job.bundled_version, nonce].join("\n")).digest("hex");
      socket.send(JSON.stringify({ type: "hello", device_id: "studio", agent_version: job.bundled_version, nonce, proof }));
      assert.equal(JSON.parse((await once(socket, "message"))[0]).type, "authenticated");
    };
    return { act, wait, connect };
  }
  return { api, file, read, start };
}

test("a noisy Direct FTP refusal can be skipped after a reload, keeping the verified core", async t => {
  const { api, file, read, start } = await server(t, true);
  const info = await api("/belabox/api/ssh/check", { ...credentials, inspect_only: true });
  assert.equal(info.operation, "install");
  assert.equal(info.saved_ssh, false);
  assert.equal(fs.existsSync(file("ssh-credentials.json")), false);
  fs.writeFileSync(file("fail-ftp"), "");
  const { wait, act, connect } = await start({ enable_ssh_on_boot: true, photo: { transfer_mode: "direct_ftp" } });
  await connect();
  assert.match((await wait("paused")).error, /SSH on boot/);
  await act("skip");
  const job = await wait("paused");
  assert.match(job.error, /Direct FTP test failed \(Connection refused\)/);
  assert.deepEqual(job.actions, ["retry", "skip", "stop", "rollback"]);
  const reload = await api(jobs);
  assert.equal(reload.jobs[0].job_id, job.job_id);
  assert.doesNotMatch(JSON.stringify(reload), /ssh-private|private-ftp|Traceback|debconf/);
  await api(jobs, { ...credentials, guided: true }, 409);
  await act("continue", 409);
  await act("skip");
  assert.equal((await wait("success")).result.control_status, "connected");
  assert.equal(JSON.parse(read("devices.json")).length, 1);
  assert.deepEqual(JSON.parse(read("ftp-connectors.json")), []);
  assert.match(read("ssh.log"), /snapshot-photo\nphoto\nrestore-photo\ncleanup/);
  assert.deepEqual((await api(jobs)).jobs, []);
});

test("Chunked Relay needs no remote FTP settings, can retry, and rolls back an update in reverse order", async t => {
  const { api, file, read, start } = await server(t);
  const first = await start();
  await first.connect();
  const installed = await first.wait("success");
  assert.deepEqual(installed.checklist.map(r => r.id), ["inspect", "core", "heartbeat", "login"]);
  assert.doesNotMatch(read("ssh.log"), /photo|diagnostics/);
  assert.equal((await api("/belabox/api/ssh/check", { device_id: "studio", inspect_only: true })).operation, "repair");
  const prior = read("devices.json");
  const login = read("ssh-credentials.json");
  fs.writeFileSync(file("offline"), "");
  fs.writeFileSync(file("version"), "0.1.0");
  const { act, wait, connect } = await start({ display_name: "Studio updated", install_diagnostics: true,
    photo: { camera_password: "camera' $login", chunk_upload_kbps: 2048 } });
  await connect();
  const offline = await wait("paused");
  assert.equal(offline.operation, "update");
  assert.match(offline.error, /Photo Upload is unavailable/);
  fs.unlinkSync(file("offline"));
  await act("retry");
  assert.match((await wait("paused")).error, /iperf3/);
  const script = read("photo.sh");
  assert.ok(script.includes('if [ "chunked_https" = direct_ftp ]'));
  assert.ok(script.includes("FRAME_FTP_PASSWORD_B64=%s\\n' ''"));
  assert.ok(script.includes(Buffer.from("camera' $login").toString("base64")));
  assert.ok(!script.includes("camera' $login"));
  if (fs.existsSync(shell)) for (const name of ["core.sh", "photo.sh"]) {
    const result = spawnSync(shell, ["-n", "-s"], { input: read(name), encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr);
  }
  await act("rollback");
  await wait("rolled_back");
  assert.match(read("ssh.log"), /diagnostics\nrestore-photo\nrestore-core\ncleanup/);
  assert.equal(read("version"), "0.1.0");
  assert.equal(read("devices.json"), prior);
  assert.equal(read("ssh-credentials.json"), login);
  assert.deepEqual(JSON.parse(read("ftp-connectors.json")), []);
});

test("the server blocks an unapproved downgrade before touching any installation files", async t => {
  const { file, read, start } = await server(t);
  fs.writeFileSync(file("version"), "99.0.0");
  const { act, wait } = await start();
  const blocked = await wait("paused");
  assert.equal(blocked.operation, "newer");
  assert.deepEqual(blocked.actions, ["retry", "stop", "rollback"]);
  await act("stop");
  await wait("stopped");
  assert.equal(read("ssh.log"), "inspect\n");
});
