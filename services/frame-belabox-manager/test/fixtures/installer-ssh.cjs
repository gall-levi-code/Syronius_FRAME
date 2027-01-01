// Loaded in a child process with --require. Never connect to a device in the installer tests.
const proc = require("node:child_process");
const spawn = proc.spawn;
proc.spawn = (bin, args, options) => {
  if (bin !== "sshpass" && bin !== "ssh") return spawn(bin, args, options);
  return spawn(process.execPath, ["-e", "(" + fakeSsh.toString() + ")()"], options);
};

async function fakeSsh() {
  const fs = require("node:fs");
  const path = require("node:path");
  const file = (name) => path.join(process.env.DATA_ROOT, name);
  let script = "";
  process.stdin.setEncoding("utf8");
  for await (const chunk of process.stdin) script += chunk;
  function trace(step) { fs.appendFileSync(file("ssh.log"), step + "\n"); }
  if (script.includes("frame-agent=missing")) {
    trace("inspect");
    const current = fs.existsSync(file("version")) && fs.readFileSync(file("version"), "utf8");
    console.log(current ? "frame-agent=installed\nframe-version=" + current + "\nframe-device=studio" : "frame-agent=missing");
    console.log("frame-belabox-ok");
  } else if (script.includes("frame-snapshot-ready")) {
    const part = script.includes("\npart=photo") ? "photo" : "core";
    trace("snapshot-" + part);
    if (part === "core" && fs.existsSync(file("version"))) fs.copyFileSync(file("version"), file("backup"));
    console.log("frame-snapshot-ready");
  } else if (script.includes("frame-restored")) {
    const photo = script.includes("\npart=photo");
    trace(photo ? "restore-photo" : "restore-core");
    if (!photo && fs.existsSync(file("backup"))) fs.copyFileSync(file("backup"), file("version"));
    console.log("frame-restored");
  } else if (script.includes("frame-snapshot-cleaned")) {
    trace("cleanup");
    console.log("frame-snapshot-cleaned");
  } else if (script.includes("frame-belabox-agent-installed")) {
    trace("core");
    fs.writeFileSync(file("core.sh"), script);
    fs.writeFileSync(file("version"), script.match(/^const VERSION = "([^"]+)";/m)[1]);
    console.log("frame-belabox-agent-installed");
  } else if (script.includes("frame-belabox-photo-agent-installed")) {
    trace("photo");
    fs.writeFileSync(file("photo.sh"), script);
    if (fs.existsSync(file("fail-ftp"))) {
      console.error("debconf: delaying package configuration, since apt-utils is not installed\n".repeat(15));
      console.error("Traceback (most recent call last):\nConnectionRefusedError: [Errno 111] Connection refused\nframe_ftp_test_failed");
      process.exitCode = 44;
    } else console.log("frame-belabox-photo-agent-installed");
  } else if (script.includes("iperf3 --version")) {
    trace("diagnostics");
    process.exitCode = 1;
  } else if (script.includes("systemctl enable ssh.service")) {
    trace("ssh-boot");
    process.exitCode = 1;
  } else {
    trace("unhandled");
    process.exitCode = 2;
  }
}
