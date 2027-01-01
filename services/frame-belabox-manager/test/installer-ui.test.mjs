import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const script = await readFile(new URL("../public/app.js", import.meta.url), "utf8");
const login = { "pair-display-name": "Studio", "pair-host": "studio.local", "pair-port": "22", "pair-user": "user", "pair-password": "ssh-secret" };
const inspection = { ok: true, device_id: "studio", installed: false, operation: "install", bundled_version: "1.2.0" };

// Exercise the real form handlers with an in-memory DOM boundary and request log.
function installer(check = inspection, devices = []) {
  const requests = [];
  const feedback = { classList: { toggle() {} } };
  const panel = { dataset: {}, focus() {}, querySelector: () => form };
  let fields = [];
  const form = {
    id: "device-wizard",
    querySelector: selector => selector === "#pair-output" ? feedback : fields.find(field => "#" + field.id === selector),
    querySelectorAll: () => fields,
  };
  const ui = vm.createContext({
    document: { getElementById: id => id === "device-panel" ? panel : null },
    window: {},
    async fetch(url, options) {
      requests.push({ url, body: options?.body && JSON.parse(options.body) });
      return { ok: true, json: async () => url.endsWith("/ssh/check") ? check : { status: "success", device_id: "studio" } };
    },
  });
  vm.runInContext(script.replace(/^initialize\(\);/m, "") + "\nrender = () => {}; globalThis.state = state;", ui);
  ui.state.status = { frame: { mode: "HYBRID" }, control: { agent_install_ready: true }, provisioning: { devices } };
  ui.normalizeSelection();
  const submit = async (values = {}) => {
    fields = Object.entries(values).map(([id, value]) => ({
      id, value, type: typeof value === "boolean" ? "checkbox" : "text", checked: value,
      closest: selector => selector === "form" ? form : null,
    }));
    await ui.runWizardSubmit({ target: form, preventDefault() {} });
  };
  return { ui, requests, submit, feedback };
}

test("a core install inspects SSH once and skips photo configuration in both directions", async () => {
  const { ui, requests, submit } = installer();
  assert.match(ui.renderAddDeviceWizard(true), /Start SSH server/);
  await submit();
  await submit(login);
  assert.equal(requests[0].url, "/belabox/api/ssh/check");
  assert.equal(requests[0].body.inspect_only, true);
  assert.match(ui.renderAddDeviceWizard(true), /Not installed.*v1\.2\.0/);
  await submit();
  assert.equal(ui.state.wizardStep, 4);
  ui.moveWizard(-1);
  assert.equal(ui.state.wizardStep, 2);
  await submit();
  assert.equal(requests.length, 1);
  assert.doesNotMatch(ui.renderAddDeviceWizard(true), /ssh-secret/);
  await submit();
  assert.equal(requests[1].url, "/belabox/api/pair/jobs");
  const body = requests[1].body;
  assert.equal(body.guided, true);
  assert.equal(body.install_diagnostics, false);
  assert.equal(body.password, login["pair-password"]);
  assert.ok(!("photo" in body));
  assert.equal(ui.wizardDraftValue("pair-password"), "");
});

test("photo transfer defaults to relay, omits stale FTP values and only sends the selected options", async () => {
  for (const direct of [false, true]) {
    const { ui, submit, requests } = installer();
    await submit();
    await submit(login);
    await submit({ "setup-ftp-enabled": true, "install-diagnostics": true });
    assert.equal(ui.state.wizardStep, 3);
    assert.match(ui.renderAddDeviceWizard(true), /value="chunked_https" selected/);
    await submit({
      "camera-ftp-user": "framecam", "camera-ftp-password": "camera-secret",
      "ftp-target-host": "ftp.example", "ftp-target-port": "2121",
      ...(direct ? { "delivery-method": "direct_ftp" } : { "photo-upload-uncapped": true }),
    });
    assert.doesNotMatch(ui.renderAddDeviceWizard(true), /camera-secret|ssh-secret/);
    await submit();
    assert.equal(requests[1].body.install_diagnostics, true);
    assert.deepEqual(requests[1].body.photo, {
      camera_username: "framecam", camera_password: "camera-secret",
      ...(direct ? { transfer_mode: "direct_ftp", target_host: "ftp.example", target_port: 2121 }
        : { transfer_mode: "chunked_https", chunk_size_bytes: 1048576, chunk_parallel_uploads: 1, chunk_upload_kbps: 0 }),
    });
    assert.equal(ui.wizardDraftValue("camera-ftp-password"), "");
  }
});

test("saved SSH works for updates and a changed address requires a fresh password", async () => {
  const device = { device_id: "studio", display_name: "Studio" };
  const { ui, submit, requests, feedback } = installer({ ...inspection, installed: true, operation: "update", installed_version: "1.1.0" }, [device]);
  ui.state.status.ssh_credentials = { devices: [{ ...device, user: "user", host: "studio.local", port: 22 }] };
  assert.equal(ui.state.selectedDeviceId, "studio", "A fresh browser should open an existing device, not the Add Device wizard");
  ui.manageAgent({ querySelectorAll: () => [] });
  await submit({ ...login, "pair-password": "", "pair-host": "other.local" });
  assert.match(feedback.textContent, /Enter the SSH password/);
  assert.equal(requests.length, 0);
  await submit({ ...login, "pair-password": "" });
  assert.match(ui.renderAddDeviceWizard(false), /v1\.1\.0.*v1\.2\.0/);
  await submit();
  assert.match(ui.renderAddDeviceWizard(false), /Finish and update/);
  await submit();
  assert.equal(requests[1].body.password, "");
  assert.equal(requests[1].body.device_id, device.device_id);
});

test("checks block mismatched identities and require consent for a newer agent", async () => {
  const check = { ...inspection, installed: true, operation: "newer", installed_version: "1.3.0", installed_device_id: "other" };
  const { ui, feedback, submit, requests } = installer(check);
  await submit();
  await submit(login);
  assert.equal(ui.state.wizardStep, 1);
  assert.match(feedback.textContent, /other/);
  check.installed_device_id = "studio";
  await submit(login);
  await submit();
  assert.match(ui.renderAddDeviceWizard(true), /id="allow-replace" required/);
  await submit({ "allow-replace": true });
  assert.equal(requests[2].body.allow_replace, true);
});

test("paused jobs escape server messages, restrict choices and confirm rollback inline", async () => {
  const { ui, requests } = installer();
  const job = {
    job_id: "job-1", status: "paused", actions: ["retry", "skip", "stop", "rollback"], error: "<failed>",
    checklist: [{ label: "Core", state: "done" }, { label: "Photos", state: "failed", optional: true, detail: "<failed>" }],
  };
  ui.state.wizardJob = job;
  const markup = ui.renderInstallJob(job);
  assert.match(markup, /1 of 2/);
  assert.equal(markup.match(/&lt;failed&gt;/g)?.length, 1);
  assert.doesNotMatch(markup, /<failed>|data-job-action="continue"/);
  assert.match(markup, /data-job-action="skip"/);
  await ui.requestJobAction("continue");
  await ui.requestJobAction("rollback");
  assert.equal(requests.length, 0);
  assert.match(ui.renderInstallJob(job), /system packages will remain/);
  await ui.requestJobAction("rollback");
  assert.deepEqual(requests, [{ url: "/belabox/api/pair/jobs/job-1/action", body: { action: "rollback" } }]);
});

test("relay-only setups require FTP configuration before switching modes", () => {
  const { ui } = installer();
  const connector = { device_id: "studio", transfer_mode: "chunked_https", target_host: "127.0.0.1" };
  ui.state.status.ftp_connectors = [connector];
  ui.state.status.devices = [{ device_id: "studio", online: true }];
  const panel = ui.renderDevicePanel("studio");
  assert.match(panel, /id="photo-transport-mode"[^>]+checked disabled/);
  assert.match(panel, /configure the server in Photo Agent setup first/);
  assert.doesNotMatch(ui.ftpCredentialLines(connector), /127\.0\.0\.1/);
  assert.equal(ui.deliveryMode({ transfer_mode: "direct_ftp" }, { transfer_mode: "chunked_https" }), "chunked_https");
});

test("paired settings only show available features, with inline setup and no empty photo dashboard", () => {
  const { ui } = installer(inspection, [{ device_id: "studio", display_name: "Studio", host: "studio.local" }]);
  ui.state.status.agent = { bundled_version: "0.9.1" };
  const live = { device_id: "studio", online: true, agent_version: "0.9.0", telemetry: {} };
  ui.state.status.devices = [live];
  ui.state.logs = { logs: ["studio: <example>"] };
  const core = ui.renderDevicePanel("studio");
  assert.match(core, /Agent update available/);
  assert.match(core, /data-section="agent-setup" open/);
  assert.match(core, /id="photo-ssh-host" value="studio.local"/);
  assert.match(core, /&lt;example&gt;/);
  assert.doesNotMatch(core, /id="(?:chunk-form|processing-form)"|data-reset-photo-queue|Photo Agent not installed|data-view-mode/);
  ui.state.status.ftp_connectors = [{ device_id: "studio", transfer_mode: "direct_ftp", camera_username: "camera" }];
  ui.state.status.ssh_credentials = { devices: [{ device_id: "studio", host: "studio.local" }] };
  live.telemetry.ftp_upload = { transfer_mode: "direct_ftp", state: "uploading", chunk_upload_kbps: 768 };
  const active = ui.renderDevicePanel("studio");
  assert.match(active, /data-relay-profile hidden/);
  assert.match(active, /id="processing-form"/);
  assert.match(active, /id="ftp-output" hidden/);
  assert.doesNotMatch(active, /id="photo-ssh-host"|Upload is capped at/);
  live.online = false;
  const offline = ui.renderDevicePanel("studio");
  assert.doesNotMatch(offline, /Live Upload|id="processing-form"/);
  assert.match(offline, /Last reported agent/);
  assert.match(offline, /id="show-ftp-password"/);
});

test("relay conflicts show a recovery path without exposing gateway markup or changing FTP errors", () => {
  const { ui } = installer(inspection, [{ device_id: "studio", display_name: "Studio" }]);
  const error = 'chunk upload HTTP 409: <!doctype html><html lang="en">internal-error-page';
  const ftp = { state: "failed", file: "camera.jpg", transfer_mode: "chunked_https", queue_count: 2, last_error: error,
    last_result: { status: "failed", file: "camera.jpg", at: new Date().toISOString(), error } };
  ui.state.status.devices = [{ device_id: "studio", online: true, telemetry: { ftp_upload: ftp } }];
  ui.state.status.ftp_connectors = [{ device_id: "studio", transfer_mode: "chunked_https", camera_username: "cam" }];
  const panel = ui.renderDevicePanel("studio");
  assert.match(panel, /Relay conflict/);
  assert.match(panel, /Retry pending/);
  assert.match(panel, /camera.jpg.*HTTP 409/);
  assert.match(panel, /data-open-photo-repair>Review repair options/);
  assert.match(panel, /data-open-photo-repair>Go to Photo Agent setup/);
  assert.doesNotMatch(panel, /internal-error-page|doctype html/);
  assert.equal(ui.transferErrorText("FTP connection refused"), "FTP connection refused");
  const published = ui.transferResultNotice(ftp, { last_publish_file: "camera.jpg", last_publish_at: new Date().toISOString() });
  assert.equal(published.state, "published");
  assert.equal(published.relayConflict, false);
});

test("paired tabs and expandable settings keep readable labels alongside decorative icons", () => {
  const { ui } = installer(inspection, [{ device_id: "studio", display_name: "Studio" }]);
  ui.state.status.devices = [{
    device_id: "studio", online: true,
    telemetry: { video_mixer: { installed: true }, ftp_upload: { state: "idle", transfer_mode: "chunked_https" } },
  }];
  ui.state.status.ftp_connectors = [{ device_id: "studio", transfer_mode: "chunked_https", camera_username: "cam" }];
  const panel = ui.renderDevicePanel("studio");
  const tabs = [...panel.matchAll(/data-workspace-tab="[^"]+">(.+?)<\/button>/g)];
  const settings = [...panel.matchAll(/<summary>(.+?)<span class="setting-value">/g)];
  assert.equal(tabs.length, 6);
  assert.equal(settings.length, 14);
  for (const [, content] of [...tabs, ...settings]) {
    assert.match(content, /^<svg [^>]*aria-hidden="true"[^>]*focusable="false"[^>]*><.+<\/svg>\w/);
  }
  const tabIcons = tabs.map(([, content]) => content.split("</svg>")[0]);
  assert.equal(new Set(tabIcons).size, tabs.length);
});

test("transfer profile choices stay local, keep exact rates and only send relevant settings to the intended device", async () => {
  const { ui, requests } = installer();
  const settings = { chunk_size_bytes: 1048576, chunk_parallel_uploads: 1, chunk_upload_kbps: 768, transfer_mode: "chunked_https" };
  const fields = {
    "photo-chunk-size": { value: "1048576" }, "photo-chunk-parallel": { value: "1" },
    "photo-chunk-kbps": { value: "768" }, "photo-upload-uncapped": { checked: false },
    "photo-transport-mode": { checked: true },
  };
  const form = {
    id: "chunk-form", dataset: { formBaseline: JSON.stringify(settings) },
    querySelector: selector => fields[selector.slice(1)],
  };
  for (const [id, field] of Object.entries(fields)) {
    field.id = id;
    field.closest = selector => selector === "form" ? form : null;
  }
  ui.document.getElementById = () => ({});
  ui.state.selectedDeviceId = "studio";
  ui.stageTransferPreset("balanced", { closest: () => form });
  assert.equal(requests.length, 0);
  assert.equal(fields["photo-chunk-kbps"].value, "2000");
  assert.equal(fields["photo-chunk-parallel"].value, "2");
  const commands = [];
  ui.sendPhotoCommand = async (command, args, target) => {
    commands.push({ command, args: { ...args }, target });
    ui.state.selectedDeviceId = "different-device";
  };
  assert.equal(await ui.applyPhotoTransport("studio", form), true);
  assert.deepEqual(commands, [{ command: "photo_transport_config_set", args: {
    chunk_upload_kbps: 2000, chunk_parallel_uploads: 2, chunk_size_bytes: 1048576,
  }, target: "studio" }]);
  commands.length = 0;
  fields["photo-transport-mode"].checked = false;
  assert.equal(await ui.applyPhotoTransport("studio", form), true);
  assert.deepEqual(commands, [{ command: "photo_transfer_mode_set", args: { mode: "direct_ftp" }, target: "studio" }]);
  commands.length = 0;
  form.dataset.formBaseline = JSON.stringify({ ...settings, transfer_mode: "direct_ftp" });
  fields["photo-transport-mode"].checked = true;
  assert.equal(await ui.applyPhotoTransport("studio", form), true);
  assert.deepEqual(commands.map(({ command, target }) => [command, target]), [
    ["photo_transport_config_set", "studio"], ["photo_transfer_mode_set", "studio"],
  ]);
});
