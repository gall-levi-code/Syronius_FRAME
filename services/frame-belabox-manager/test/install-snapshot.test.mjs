import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { cleanupScript, restoreScript, snapshotScript } from "../dist/installSnapshot.js";

const shell = process.platform === "win32" ? path.join(process.env.ProgramFiles, "Git/bin/sh.exe") : "/bin/sh";
const skip = !fs.existsSync(shell) && "POSIX shell unavailable";

// Redirect all system paths and service operations to the fixture, even when running as root in CI.
const setup = `set -eu
export HOME="$PWD"
systemctl() (
  kind=system
  if [ "$1" = --user ]; then kind=user; shift; fi
  action="$1"; shift
  if [ "\${1:-}" = --quiet ]; then shift; fi
  state="$HOME/state/$kind-\${1:-none}"
  case "$action" in
    show|daemon-reload) exit 0 ;;
    is-enabled) if [ -f "$state.enabled" ]; then echo enabled; else echo disabled; exit 1; fi ;;
    is-active) test -f "$state.active" ;;
    stop) rm -f "$state.active" ;;
    start) touch "$state.active" ;;
    disable) rm -f "$state.enabled" ;;
    enable) touch "$state.enabled" ;;
    *) exit 91 ;;
  esac
)
sudo() { [ "$1" = -n ] || exit 92; shift; "$@"; }
crontab() { if [ "$1" = -l ]; then cat "$HOME/cron"; else cp "$1" "$HOME/cron"; fi; }
kill() { exit 93; }
nohup() { exit 94; }
`;

function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "frame rollback "));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const id = randomUUID();
  const app = ".frame-belabox-agent";
  const exists = file => fs.existsSync(path.join(dir, file));
  const read = file => fs.readFileSync(path.join(dir, file), "utf8");
  const write = (file, data = "") => {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), data);
  };
  const run = (script, failure) => {
    const isolated = script.replace("system_dir=/etc/systemd/system", 'system_dir="$HOME/system"');
    assert.doesNotMatch(isolated, /\/etc\//);
    const result = spawnSync(shell, ["-s"], { input: setup + isolated, cwd: dir, encoding: "utf8", timeout: 20000 });
    assert.ifError(result.error);
    if (failure) {
      assert.notEqual(result.status, 0);
      assert.match(result.stderr, failure);
    } else assert.equal(result.status, 0, result.stderr);
  };
  write("cron", "0 1 * * * unrelated-task\n");
  fs.mkdirSync(path.join(dir, "state"));
  return { app, dir, id, exists, read, write, run };
}

test("rejects unexpected input before shell interpolation", () => {
  assert.throws(() => cleanupScript("../../other"));
  assert.throws(() => snapshotScript(randomUUID(), "unrelated", ""));
  assert.throws(() => restoreScript(randomUUID(), "core", "'; bad"));
});

test("first install can be undone and retried without losing photos, logs or unrelated cron edits", { skip }, t => {
  const { app, id, write, run, read, exists } = fixture(t);
  const snapshot = snapshotScript(id, "core", "", true);
  const restore = restoreScript(id, "core", "");
  const unit = "frame-belabox-agent.service";
  run(restore, /missing_install_snapshot/);
  run(snapshot);
  write(app + "/agent.env", "new secrets");
  write(app + "/node_modules/ws/index.js", "new dependency");
  write(app + "/agent.log", "recent logs");
  write(app + "/photo-spool/ready/one.jpg", "queued photo");
  write("system/" + unit, "new unit");
  write("state/system-" + unit + ".enabled");
  write("state/system-" + unit + ".active");
  write("state/system-ssh.service.enabled");
  write("state/system-ssh.service.active");
  write("cron", "0 2 * * * changed-task\n@reboot node /home/example/" + app + "/belabox-agent.mjs\n");
  run(restore);
  assert.equal(exists(app + "/agent.env"), false);
  assert.equal(exists(app + "/node_modules"), false);
  assert.equal(exists("system/" + unit), false);
  assert.equal(exists("state/system-" + unit + ".active"), false);
  assert.equal(exists("state/system-" + unit + ".enabled"), false);
  assert.equal(exists("state/system-ssh.service.enabled"), false);
  assert.equal(exists("state/system-ssh.service.active"), true);
  assert.equal(read(app + "/agent.log"), "recent logs");
  assert.equal(read(app + "/photo-spool/ready/one.jpg"), "queued photo");
  assert.equal(read("cron"), "0 2 * * * changed-task\n");
  run(restore);
  run(snapshot);
  write(app + "/agent.env", "another attempt");
  run(restore);
  assert.equal(exists(app + "/agent.env"), false);
  run(cleanupScript(id));
  run(cleanupScript(id));
  assert.equal(exists(".frame-belabox-snapshots/" + id), false);
});

test("photo recovery leaves a repaired core running, then core recovery restores its own baseline", { skip }, t => {
  const { app, dir, id, write, run, read, exists } = fixture(t);
  const env = app + "/photo-agent/photo-agent.env";
  const unit = "frame-belabox-photo-agent.service";
  const user = ".config/systemd/user/" + unit;
  const modules = app + "/node_modules/ws/index.js";
  write(app + "/belabox-agent.mjs", "old agent");
  write(modules, "old package");
  write(env, "old token");
  write(app + "/photo-config.json", "original settings");
  write(user, "user service");
  write("state/user-" + unit + ".active");
  write("state/user-" + unit + ".enabled");
  run(snapshotScript(id, "core", ""));
  write(app + "/belabox-agent.mjs", "updated agent");
  write(modules, "updated package");
  write(env, "refreshed token");
  run(snapshotScript(id, "photo", ""));
  write(env, "bad photo install");
  write(user, "replacement");
  write(app + "/photo-config.json", "bad settings");
  write("system/" + unit, "replacement");
  write("state/system-" + unit + ".active");
  fs.unlinkSync(path.join(dir, "state/user-" + unit + ".active"));
  run(restoreScript(id, "photo", ""));
  assert.equal(read(app + "/belabox-agent.mjs"), "updated agent");
  assert.equal(read(env), "refreshed token");
  assert.equal(read(app + "/photo-config.json"), "original settings");
  assert.equal(read(user), "user service");
  assert.equal(exists("state/user-" + unit + ".active"), true);
  assert.equal(exists("system/" + unit), false);
  run(restoreScript(id, "core", ""));
  assert.equal(read(env), "old token");
  assert.equal(read(app + "/belabox-agent.mjs"), "old agent");
  assert.equal(read(modules), "old package");
});

test("recovery fails closed on a busy installer or a damaged backup before stopping services", { skip }, t => {
  const { app, dir, id, run, read, write, exists } = fixture(t);
  const active = "state/system-frame-belabox-agent.service.active";
  write(active);
  write(app + "/agent.env", "original");
  run(snapshotScript(id, "core", ""));
  write(app + "/agent.env", "current");
  const restore = restoreScript(id, "core", "");
  run("flock() { return 1; }\nsleep() { :; }\n" + restore, /install_still_running/);
  assert.equal(read(app + "/agent.env"), "current");
  fs.unlinkSync(path.join(dir, ".frame-belabox-snapshots", id, "core", "agent.env"));
  run(restore, /missing_agent_file_snapshot/);
  assert.equal(read(app + "/agent.env"), "current");
  assert.equal(exists(active), true);
});

test("symlinked agent credentials and snapshot directories are rejected", { skip: skip || process.platform === "win32" }, t => {
  const { app, dir, id, run, write, read } = fixture(t);
  write(app + "/untouched", "original");
  fs.symlinkSync("untouched", path.join(dir, app, "agent.env"));
  run(snapshotScript(id, "core", ""), /unsafe_agent_file/);
  run(restoreScript(id, "core", ""), /missing_install_snapshot/);
  fs.symlinkSync(path.join(dir, app), path.join(dir, ".frame-belabox-snapshots", id, "photo"));
  run(restoreScript(id, "photo", ""), /unsafe_agent_directory/);
  assert.equal(read(app + "/untouched"), "original");
});
