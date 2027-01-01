const ADD_DEVICE_ID = "__add__";
const THEME_MODE_KEY = "frame-theme";
const LEGACY_PORTAL_THEME_KEY = "frame-portal-theme";
const THEME_PROFILE_ID_KEY = "frame-theme-profile-id";
const THEME_PROFILE_KEY = "frame-theme-profile";
const THEME_CUSTOM_PROFILES_KEY = "frame-theme-custom-profiles";
const COMPAT_THEME_KEYS = ["frame-gallery-theme-mode"];
const LAST_DEVICE_KEY = "frame-belabox-last-device";
const LAST_WORKSPACE_TAB_KEY = "frame-belabox-workspace-tab";
const REFRESH_INTERVAL_MS = 2000;
const COMMAND_POLL_INTERVAL_MS = 500;
const OPEN_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3h6v6M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>';
const COPY_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3"/></svg>';
const WIZARD_STEPS = ["Before you begin", "Connect", "Features", "Photo transfer", "Review"];

const SECTION_ICONS = {
  overview: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  photos: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m3 17 5-4 3 2 5-5 5 5"/>',
  mixer: '<rect x="2" y="5" width="14" height="14" rx="2"/><path d="m16 10 6-4v12l-6-4"/>',
  connections: '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="2" y="16" width="6" height="5" rx="1"/><rect x="16" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M5 16v-4h14v4"/>',
  diagnostics: '<path d="M3 19a10 10 0 1 1 18 0H3ZM12 5v2M5 10l1.5 1M19 10l-1.5 1M12 15l3-6"/><circle cx="12" cy="15" r="1"/>',
  system: '<path d="m10 2-.7 2.6-2.2 1.3-2.6-.6-2 3.4 1.9 2v2.6l-1.9 2 2 3.4 2.6-.6 2.2 1.3L10 22h4l.7-2.6 2.2-1.3 2.6.6 2-3.4-1.9-2v-2.6l1.9-2-2-3.4-2.6.6-2.2-1.3L14 2Z"/><circle cx="12" cy="12" r="3.5"/>',
  agent: '<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M9 9h6v6H9ZM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3"/>',
  encoder: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8m-4-4v4m-2-13 5 2.5-5 2.5Z"/>',
  transfer: '<path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
  crop: '<path d="M6 2v14a2 2 0 0 0 2 2h14M2 6h2m6 0h6a2 2 0 0 1 2 2v6m0 6v2"/>',
  camera: '<path d="M4 7h3l2-3h6l2 3h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="4"/>',
  route: '<circle cx="5" cy="6" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M7.5 6H18a3 3 0 0 1 0 6H6a3 3 0 0 0 0 6h10.5"/>',
  test: '<path d="M9 3h6m-5 0v6L3.5 19a1.3 1.3 0 0 0 1.1 2h14.8a1.3 1.3 0 0 0 1.1-2L14 9V3M7 14h10"/>',
  signal: '<circle cx="12" cy="12" r="2"/><path d="M8 7a6.4 6.4 0 0 0 0 10m8-10a6.4 6.4 0 0 1 0 10M5 4a10.6 10.6 0 0 0 0 16M19 4a10.6 10.6 0 0 1 0 16"/>',
  tag: '<path d="M3 4a1 1 0 0 1 1-1h8l9 9-9 9-9-9Z"/><circle cx="8" cy="8" r="1.5"/>',
  terminal: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m6 9 3 3-3 3m6 0h5"/>',
  telemetry: '<path d="M2 12h5l3-9 4 18 3-9h5"/>',
  logs: '<path d="M5 3h10l4 4v14H5ZM14 3v5h5M9 12h6m-6 4h6"/>',
  recovery: '<path d="M3 5v5h5M3 10a9 9 0 1 1 1 7M12 7v5l3 2"/>',
  remove: '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
};

function sectionIcon(name) {
  return `<svg class="section-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${SECTION_ICONS[name]}</svg>`;
}
const JOB_ACTIONS = {
  retry: "Retry step", continue: "Continue without heartbeat", skip: "Skip this step",
  stop: "Stop and keep changes", rollback: "Cancel and roll back",
};
const WORKSPACE_TABS = ["overview", "photos", "mixer", "connections", "diagnostics", "system"];
const TRANSFER_PRESETS = {
  protect: { label: "Protect Stream", chunk_size_bytes: 1048576, chunk_parallel_uploads: 1, chunk_upload_kbps: 768 },
  balanced: { label: "Balanced", chunk_size_bytes: 1048576, chunk_parallel_uploads: 2, chunk_upload_kbps: 2000 },
  fast: { label: "Fast", chunk_size_bytes: 4194304, chunk_parallel_uploads: 4, chunk_upload_kbps: 0 },
};
const THEME_STORAGE_KEYS = new Set([
  THEME_MODE_KEY,
  LEGACY_PORTAL_THEME_KEY,
  THEME_PROFILE_ID_KEY,
  THEME_PROFILE_KEY,
  THEME_CUSTOM_PROFILES_KEY,
  ...COMPAT_THEME_KEYS,
]);

const elements = {
  deviceTabs: document.getElementById("device-tabs"),
  devicePanel: document.getElementById("device-panel"),
  themeToggle: document.getElementById("theme-toggle"),
};

const state = {
  selectedDeviceId: readLastDeviceId(),
  status: null,
  telemetry: null,
  logs: null,
  formDraft: {},
  detailsOpen: {},
  workspaceTab: readWorkspaceTab(),
  panelLocked: false,
  panelHoldKey: "",
  wizardStep: 0,
  wizardSshCheckKey: "",
  wizardSshCheckResult: null,
  wizardDevice: null,
  wizardJob: null,
  jobRequest: "",
  jobNotice: "",
  jobConfirmation: "",
  criticalAction: null,
};

initialize();

function initialize() {
  initializeTheme();
  ensureCriticalActionDialog();
  ensureConfirmationDialog();
  elements.themeToggle.addEventListener("click", toggleTheme);
  window.addEventListener("storage", handleThemeStorageChange);
  window.addEventListener("beforeunload", handleCriticalBeforeUnload);
  document.addEventListener("click", blockCriticalNavigation, true);
  elements.deviceTabs.addEventListener("click", (event) => {
    const tab = event.target.closest("[data-device-tab]");
    if (!tab) return;
    event.preventDefault();
    if (state.selectedDeviceId !== tab.dataset.deviceTab) clearSecrets(elements.devicePanel);
    state.selectedDeviceId = tab.dataset.deviceTab;
    state.panelHoldKey = "";
    if (state.selectedDeviceId === ADD_DEVICE_ID) resetWizard();
    else writeLastDeviceId(state.selectedDeviceId);
    render();
  });
  elements.devicePanel.addEventListener("input", handlePanelInput);
  elements.devicePanel.addEventListener("change", handlePanelChange);
  elements.devicePanel.addEventListener("focusin", holdCurrentPanelRender);
  elements.devicePanel.addEventListener("pointerdown", holdCurrentPanelRender);
  elements.devicePanel.addEventListener("keydown", handleWorkspaceTabKeydown);
  elements.devicePanel.addEventListener("click", handlePanelClick);
  elements.devicePanel.addEventListener("submit", handlePanelSubmit);
  elements.devicePanel.addEventListener("toggle", rememberDetailsState, true);
  void refresh(true);
  setInterval(() => refresh(true), REFRESH_INTERVAL_MS);
}

async function refresh(quiet = false) {
  try {
    const [status, telemetry, logs] = await Promise.all([
      fetchJson("/belabox/api/status"),
      fetchJson("/belabox/api/telemetry"),
      fetchJson("/belabox/api/logs"),
    ]);
    const initial = !state.status;
    state.status = status;
    state.telemetry = telemetry;
    state.logs = logs;
    // Reopen the active checklist before rendering unrelated device warnings.
    if (initial) await resumeInstall();
    normalizeSelection();
    render();
    window.FrameFeedback.clearIssue("connection", { notify: "Belabox Manager reconnected." });
  } catch (error) {
    window.FrameFeedback.issue("connection", {
      message: `Belabox Manager could not refresh. Device measurements may be out of date.\n${error.message}`,
      tone: "error", summary: "Belabox data unavailable",
      target: elements.devicePanel.querySelector(".panel-head .panel-actions") ? "#device-panel .panel-head .panel-actions" : "#device-panel",
      action: { label: "Retry", onClick: () => refresh(true) },
    });
    if (!quiet) throw error;
  }
}

function normalizeSelection() {
  const devices = pairedDevices();
  if (!devices.length) {
    state.selectedDeviceId = ADD_DEVICE_ID;
    return;
  }
  if (state.selectedDeviceId === ADD_DEVICE_ID) return;
  if (!devices.some((device) => device.device_id === state.selectedDeviceId)) {
    const stored = readLastDeviceId();
    state.selectedDeviceId = devices.some((device) => device.device_id === stored) ? stored : devices[0].device_id;
  }
  writeLastDeviceId(state.selectedDeviceId);
}

function render() {
  if (!state.status) return;
  const devices = pairedDevices();
  const tabs = renderDeviceTabs(devices);
  if (state.renderedTabs !== tabs) {
    elements.deviceTabs.innerHTML = tabs;
    state.renderedTabs = tabs;
  }
  elements.deviceTabs.hidden = state.selectedDeviceId === ADD_DEVICE_ID;
  const panelKey = state.selectedDeviceId;
  if (elements.devicePanel.dataset.panelKey !== panelKey && !elements.deviceTabs.hidden) {
    const active = elements.deviceTabs.querySelector('[aria-selected="true"]');
    if (active) {
      const { left, right } = active.getBoundingClientRect();
      const bar = elements.deviceTabs.getBoundingClientRect();
      elements.deviceTabs.scrollLeft += Math.min(0, left - bar.left) + Math.max(0, right - bar.right);
    }
  }
  const shouldRenderPanel = elements.devicePanel.dataset.panelKey !== panelKey || (!state.panelLocked && !panelRenderHeld(panelKey));
  if (shouldRenderPanel) {
    const focused = document.activeElement;
    const section = focused?.matches("summary") && focused.closest("[data-panel-key]")?.dataset.panelKey === panelKey
      ? focused.parentElement.dataset.section : null;
    rememberCurrentDetailsState();
    elements.devicePanel.dataset.panelKey = panelKey;
    elements.devicePanel.innerHTML = panelKey === ADD_DEVICE_ID
      ? renderAddDeviceWizard(devices.length === 0)
      : renderDevicePanel(panelKey);
    restoreFormDraft();
    restoreDetailsState();
    if (section) elements.devicePanel.querySelector(`details[data-section="${section}"] > summary`)?.focus({ preventScroll: true });
  }
  const issues = (state.status.issues || []).join("\n\n");
  // The wizard reports only the requirements for the selected features.
  if (panelKey === ADD_DEVICE_ID) {
    window.FrameFeedback.clearIssue("manager-configuration");
  } else if (issues) {
    window.FrameFeedback.issue("manager-configuration", {
      message: issues, tone: "warning", summary: "Belabox needs attention", target: "#device-panel .panel-head .panel-actions",
    });
  } else {
    window.FrameFeedback.clearIssue("manager-configuration", { notify: "Belabox configuration issues resolved." });
  }
}

function renderDeviceTabs(devices) {
  const deviceTabs = devices.map((device) => {
    const live = liveDevice(device.device_id);
    const active = state.selectedDeviceId === device.device_id;
    return `<a href="#" role="tab" aria-controls="device-panel" aria-selected="${active}" class="device-tab ${active ? "active" : ""}" data-device-tab="${escapeAttr(device.device_id)}">
      <span class="status-dot ${live?.online ? "online" : ""}" aria-hidden="true"></span>
      <span>${escapeHtml(device.display_name || device.device_id)}</span>
    </a>`;
  }).join("");
  const addActive = state.selectedDeviceId === ADD_DEVICE_ID;
  return `${deviceTabs}<a href="#" role="tab" aria-controls="device-panel" aria-selected="${addActive}" class="device-tab add ${addActive ? "active" : ""}" data-device-tab="${ADD_DEVICE_ID}">Add Device</a>`;
}

function renderAddDeviceWizard(isEmpty) {
  const editing = state.wizardDevice;
  const job = state.wizardJob;
  const caption = job?.device_id || editing?.display_name || (isEmpty ? "First Belabox" : "New Belabox");
  const page = job ? renderInstallJob(job) : [
    wizardWelcomeStep, wizardConnectStep, wizardFeaturesStep, wizardPhotoStep, wizardInstallStep,
  ][state.wizardStep]();
  return `<div class="panel-head wizard-head">
      <div>
        <p class="eyebrow">${escapeHtml(caption)}</p>
        <h2>${job ? "Agent installation" : editing ? "Manage Belabox Agent" : "Connect a Belabox"}</h2>
      </div>
      <div class="panel-actions">
        ${isEmpty || job ? "" : '<button class="secondary" type="button" data-wizard-cancel>Cancel</button>'}
        <span class="pill ${hybridReady() ? "online" : "warn"}">${hybridReady() ? "Hybrid ready" : "Hybrid required"}</span>
      </div>
    </div>
    <form id="device-wizard" class="wizard" data-wizard-step="${state.wizardStep}">
      ${job ? "" : `<nav class="wizard-steps" aria-label="Installation steps">${wizardStepLabels()}</nav>`}
      ${page}
      ${job ? "" : '<p id="pair-output" role="status" class="wizard-feedback" hidden></p>'}
    </form>`;
}

function wizardStepLabels() {
  return WIZARD_STEPS.map((label, index) => ({ label, index }))
    .filter(({ index }) => index !== 3 || wizardDraftChecked("setup-ftp-enabled"))
    .map(({ label, index }, number) => `<span class="${index === state.wizardStep ? "active" : index < state.wizardStep ? "done" : ""}"${index === state.wizardStep ? ' aria-current="step"' : ""}>${number + 1}. ${escapeHtml(label)}</span>`)
    .join("");
}

function wizardWelcomeStep() {
  return `<section class="wizard-step">
      <h3>Before you begin</h3>
      <p>The core agent lets you open your encoder remotely and check device health. Photo transfer and network tests are optional.</p>
      ${hybridReady() ? "" : '<p class="warning-list">Enable Hybrid access and configure a public hostname in FRAME Setup before connecting this device.</p>'}
      <ol class="wizard-guide">
        <li><strong>Find the local address.</strong> Open your Belabox dashboard on the same network as FRAME. Note the device IP address or hostname.</li>
        <li><strong>Start SSH.</strong> Open <b>Advanced / developer</b> in the dashboard. Choose <b>Start SSH server</b> if it is stopped.</li>
        <li><strong>Get your SSH login.</strong> Note the username next to <b>SSH password</b>. Choose <b>Show</b> or use your own SSH password if you set one.</li>
      </ol>
      <p class="hint">SSH gives FRAME local access for setup and maintenance. Nothing is installed until you confirm on the review page.</p>
      <div class="actions wizard-actions"><button type="submit" ${hybridReady() ? "" : "disabled"}>Next</button></div>
    </section>`;
}

function wizardConnectStep() {
  const editing = state.wizardDevice;
  const saved = editing && savedSshCredential(editing.device_id);
  return `<section class="wizard-step">
      <h3>Connect to your Belabox</h3>
      <p>Next checks your login and looks for an installed agent. No changes will be made.</p>
      <div class="form-grid">
        <label>Device name<input id="pair-display-name" name="display_name" required maxlength="64" placeholder="Studio Belabox" ${editing ? "readonly" : ""}></label>
        <label>Local IP address or hostname<input id="pair-host" name="host" required autocomplete="off" placeholder="192.168.1.25"></label>
        <label>SSH username<input id="pair-user" name="user" required autocomplete="username" value="user"></label>
        <label>SSH password<input id="pair-password" name="password" type="password" ${saved ? 'placeholder="Leave blank to use the saved login"' : 'required'} autocomplete="current-password"></label>
      </div>
      <details class="nested-details">
        <summary>Connection options</summary>
        <div class="form-grid">
          <label>SSH port<input id="pair-port" name="port" type="number" min="1" max="65535" value="22" required></label>
          ${sshCredentialSaveEnabled() ? '<label class="check-row"><input id="remember-ssh" name="remember_ssh" type="checkbox">Save encrypted SSH login for maintenance</label>' : ""}
          <label class="check-row wide"><input id="enable-ssh-on-boot" name="enable_ssh_on_boot" type="checkbox">Keep SSH enabled after a restart</label>
        </div>
      </details>
      ${wizardNavButtons()}
    </section>`;
}

function versionLabel(value) {
  return value ? `v${String(value).replace(/^v/, "")}` : "Unknown";
}

function agentPlan(check) {
  const installed = check.installed ? versionLabel(check.installed_version) : "Not installed";
  const available = versionLabel(check.bundled_version);
  const action = { install: "Install", update: "Update", repair: "Repair", newer: "Downgrade", unknown: "Replace" }[check.operation] || "Replace";
  const confirm = check.operation === "newer" || check.operation === "unknown";
  return { installed, available, action, confirm };
}

function wizardFeaturesStep() {
  const plan = agentPlan(state.wizardSshCheckResult);
  const existing = ftpConnector(wizardDeviceId());
  return `<section class="wizard-step">
      <h3>Choose features</h3>
      <div class="agent-card">
        <div><strong>Core Agent · Required</strong><span>Remote control and device health</span></div>
        <dl>${rows([["Installed", plan.installed], ["Available in FRAME", plan.available]])}</dl>
        <span class="pill ${plan.confirm ? "warn" : "online"}">${plan.action}</span>
      </div>
      <p>Optional features can be added later. Existing features stay in place unless you choose to reconfigure them.</p>
      <label class="check-row feature-option"><input id="setup-ftp-enabled" type="checkbox">
        <span><strong>${existing ? "Reconfigure" : "Install"} Photo Transfer</strong>Receive photos from a camera over local FTP and send them to FRAME.</span>
      </label>
      <label class="check-row feature-option"><input id="install-diagnostics" type="checkbox">
        <span><strong>Install network diagnostics</strong>Add tools for testing your network connection.</span>
      </label>
      ${wizardNavButtons()}
    </section>`;
}

function deliveryMode(connector, ftp) {
  if (!connector) return "chunked_https";
  return ftp?.transfer_mode || ftp?.transport || connector.transfer_mode || "direct_ftp";
}

function deliverySelect(mode) {
  return `<label class="wide">Send photos using
      <select id="delivery-method" name="transfer_mode">
        <option value="chunked_https" ${mode === "chunked_https" ? "selected" : ""}>FRAME Chunked Relay (recommended)</option>
        <option value="direct_ftp" ${mode === "direct_ftp" ? "selected" : ""}>Direct FTP</option>
      </select>
    </label>`;
}

function directFtpFields(connector, mode) {
  return `<fieldset class="form-grid wide wizard-destination" data-destination="direct_ftp" ${mode === "direct_ftp" ? "" : "hidden disabled"}>
      <legend>FRAME FTP server</legend>
      <p class="hint wide">Use an address and port the Belabox can reach. FRAME must have FTP credentials configured.</p>
      <label>FTP host or IP address<input id="ftp-target-host" name="target_host" value="${escapeAttr(ftpTargetHost(connector))}" required></label>
      <label>FTP port<input id="ftp-target-port" name="target_port" type="number" min="1" max="65535" value="${escapeAttr(connector?.target_port || state.status.ftp_connector?.target_port || 2121)}" required></label>
    </fieldset>`;
}

function wizardPhotoStep() {
  const connector = ftpConnector(wizardDeviceId());
  const ftp = liveDevice(wizardDeviceId())?.telemetry?.ftp_upload;
  const mode = wizardDraftValue("delivery-method", deliveryMode(connector, ftp));
  const chunkSizeMax = Math.min(8388608, Math.max(262144, Number(state.status.chunk_upload?.chunk_size_bytes || 4194304)));
  const defaults = TRANSFER_PRESETS.protect;
  const uncapped = wizardDraftChecked("photo-upload-uncapped");
  return `<section class="wizard-step">
      <h3>Photo transfer</h3>
      <p>Use this login on your camera to send photos to the Belabox. You can view the password after setup in Photo Transfer.</p>
      <div class="form-grid">
        <label>Camera FTP username<input id="camera-ftp-user" name="camera_username" value="${escapeAttr(connector?.camera_username || state.status.ftp_connector?.camera_username || "framecam")}" required></label>
        <label>Camera FTP password<input id="camera-ftp-password" name="camera_password" type="password" minlength="5" maxlength="128" autocomplete="new-password" placeholder="${connector ? "Leave blank to keep current" : "Leave blank to generate"}"></label>
        ${deliverySelect(mode)}
        ${directFtpFields(connector, mode)}
      </div>
      <fieldset class="wizard-destination" data-destination="chunked_https" ${mode === "chunked_https" ? "" : "hidden disabled"}>
        <legend>Stream protection</legend>
        <p class="hint">Chunked Relay uses your Hybrid connection and FRAME Photo Upload. No FRAME FTP server is required.</p>
        <div class="preset-row" aria-label="Transfer presets">
          ${Object.entries(TRANSFER_PRESETS).map(([key, preset]) => `<button class="preset-button" type="button" data-wizard-preset="${escapeAttr(key)}"><strong>${escapeHtml(preset.label)}</strong><span>${escapeHtml(presetSummary(preset))}</span></button>`).join("")}
        </div>
        <p class="hint">Protect Stream limits upload speed while live. Fast can reduce streaming quality.</p>
        <details class="nested-details"><summary>Customize bandwidth and connections</summary>
          <div class="form-grid slider-grid">
            ${sliderControl("photo-chunk-size", "chunk_size_bytes", "Chunk size", 262144, chunkSizeMax, 262144, Math.min(chunkSizeMax, defaults.chunk_size_bytes), formatChunkSize)}
            ${sliderControl("photo-chunk-parallel", "chunk_parallel_uploads", "Parallel uploads", 1, 4, 1, defaults.chunk_parallel_uploads, value => `${value} connection${value === 1 ? "" : "s"}`)}
            <label class="check-row wide"><input id="photo-upload-uncapped" name="upload_uncapped" type="checkbox" ${uncapped ? "checked" : ""}>Uncapped upload</label>
            ${sliderControl("photo-chunk-kbps", "chunk_upload_kbps", "Upload cap", 64, 50000, 1, defaults.chunk_upload_kbps, formatUploadCap, uncapped, "Uncapped")}
          </div>
        </details>
      </fieldset>
      ${wizardNavButtons()}
    </section>`;
}

function wizardInstallStep() {
  const check = state.wizardSshCheckResult;
  const plan = agentPlan(check);
  const photo = wizardDraftChecked("setup-ftp-enabled") && photoOptions();
  const direct = photo?.transfer_mode === "direct_ftp";
  const saved = savedSshCredential(check.device_id);
  return `<section class="wizard-step">
      <h3>Review your installation</h3>
      <dl>${rows([
        ["Device", wizardDraftValue("pair-display-name")],
        ["SSH login", `${wizardDraftValue("pair-user")}@${wizardDraftValue("pair-host")}:${wizardDraftValue("pair-port")}`],
        ["Installed agent", plan.installed],
        ["Available in FRAME", plan.available],
        ["Core Agent", `${plan.action} agent and start on boot`],
        ["Diagnostics", wizardDraftChecked("install-diagnostics") ? "Install network tools" : "No change"],
        ["Photo transfer", !photo ? "No change" : direct ? `Direct FTP · ${photo.target_host}:${photo.target_port}` : `Chunked Relay · ${presetSummary(photo)}`],
        ...(photo ? [["Camera FTP login", `${photo.camera_username} · port ${state.status.ftp_connector?.camera_port || 2121}`]] : []),
        ["SSH on boot", wizardDraftChecked("enable-ssh-on-boot") ? "Enable" : "No change"],
        ["Maintenance login", wizardDraftChecked("remember-ssh") ? "Save encrypted" : saved ? "Keep saved login" : "Do not save"],
      ])}</dl>
      <p class="hint">FRAME will install missing dependencies, start the core service and check its connection before setting up optional features.</p>
      <p class="hint">You can stop between steps. Rollback restores FRAME agent files and services. System packages stay installed.</p>
      ${plan.confirm ? `<label class="check-row warning-list"><input type="checkbox" id="allow-replace" required>${check.operation === "newer" ? "This agent is newer than the copy in FRAME." : "FRAME could not verify the installed version."} I agree to replace it with ${escapeHtml(plan.available)}.</label>` : ""}
      <div class="actions wizard-actions final">
        <button type="button" class="secondary" data-wizard-back>Back</button>
        <button id="pair-device" class="install-action" type="submit">Finish and ${plan.action.toLowerCase()}</button>
      </div>
    </section>`;
}

function wizardNavButtons() {
  return `<div class="actions wizard-actions">
    <button type="button" class="secondary" data-wizard-back>Back</button>
    <button type="submit" ${state.wizardStep === 1 ? 'id="check-ssh"' : ""}>Next</button>
  </div>`;
}

function renderDevicePanel(deviceId) {
  const provisioned = pairedDevices().find((device) => device.device_id === deviceId);
  const live = liveDevice(deviceId);
  const telemetry = live?.telemetry || {};
  const ftp = telemetry.ftp_upload || {};
  const photoTelemetryReady = Object.keys(ftp).length > 0;
  const diagnostics = telemetry.network_diagnostics || {};
  const egress = telemetry.egress || {};
  const relayHealth = live?.relay_health || {};
  const framePipeline = state.status.photo_pipeline || {};
  const remoteBelaui = telemetry.remote_belaui || state.status.remote_belaui || {};
  const videoMixer = telemetry.video_mixer;
  const cameraFtp = ftp.camera_ftp || {};
  const connector = ftpConnector(deviceId);
  const savedSsh = savedSshCredential(deviceId);
  const processing = processingSettings(ftp);
  const resizeEnabled = processing.long_edge_px > 0;
  const sizeLimitEnabled = processing.max_output_mb > 0;
  const preprocess = ftp.preprocess || {};
  const chunkSize = Number(ftp.chunk_size_bytes ?? state.status.chunk_upload?.chunk_size_bytes ?? 4194304);
  const chunkSizeMax = Math.min(8388608, Math.max(262144, Number(state.status.chunk_upload?.chunk_size_bytes || 4194304)));
  const chunkParallel = Number(ftp.chunk_parallel_uploads ?? state.status.chunk_upload?.chunk_parallel_uploads ?? 1);
  const chunkUploadKbps = Number(ftp.chunk_upload_kbps ?? state.status.chunk_upload?.chunk_upload_kbps ?? 0);
  const uploadUncapped = chunkUploadKbps <= 0;
  const setupMode = deliveryMode(connector, ftp);
  const chunkRelayEnabled = setupMode === "chunked_https";
  const hasPhotos = Boolean(connector || photoTelemetryReady);
  const canAdjustPhotos = Boolean(live?.online && photoTelemetryReady);
  const needsDirectSetup = !connector || (connector.transfer_mode === "chunked_https" && chunkRelayEnabled);
  const deliveryLabel = chunkRelayEnabled ? "Chunked Relay" : "Direct FTP";
  const processingBaseline = JSON.stringify({
    enabled: processing.enabled,
    long_edge_px: resizeEnabled ? processing.long_edge_px : 0,
    jpeg_quality: processing.jpeg_quality,
    max_output_mb: sizeLimitEnabled ? processing.max_output_mb : 0,
  });
  const transferBaseline = JSON.stringify({
    chunk_size_bytes: chunkSize,
    chunk_parallel_uploads: chunkParallel,
    chunk_upload_kbps: chunkUploadKbps,
    transfer_mode: chunkRelayEnabled ? "chunked_https" : "direct_ftp",
  });
  const remoteUrl = remoteAccessUrl(deviceId);
  const mixerUrl = mixerAccessUrl(deviceId);
  const mixerInstalled = videoMixer?.installed === true;
  const mixerReachable = Boolean(live?.online && videoMixer?.state === "reachable");
  const mixerStatus = !live?.online
    ? "Unavailable"
    : mixerReachable
      ? "Running"
      : videoMixer?.state === "unchecked" ? "Checking" : "Stopped";
  const mixerStatusTone = mixerReachable ? "online" : "warn";
  const workspaceTabs = [
    ["overview", "Overview"],
    ["photos", "Photo Transfer"],
    ...(mixerInstalled ? [["mixer", "Video Mixer"]] : []),
    ["connections", "Connections"],
    ["diagnostics", "Diagnostics"],
    ["system", "System"],
  ];
  const slowdown = slowdownSummary(live, connector, ftp, preprocess, egress, chunkUploadKbps);
  const setupButtonLabel = connector ? "Repair Photo Agent" : "Install Photo Agent";
  const agentInstallReady = hybridReady();
  const displayName = provisioned?.display_name || deviceId;
  const bundledAgentVersion = state.status.agent?.bundled_version || "";
  const updateAvailable = live?.agent_version && bundledAgentVersion &&
    /^\d+\.\d+\.\d+$/.test(live.agent_version) && /^\d+\.\d+\.\d+$/.test(bundledAgentVersion) &&
    bundledAgentVersion.localeCompare(live.agent_version, "en", { numeric: true }) > 0;
  const queueResetAvailable = Boolean(live?.online && live.agent_version === bundledAgentVersion);
  const agentHealth = live?.online ? "Online" : "Offline";
  const reportedVersion = live?.agent_version ? versionLabel(live.agent_version) : "Unknown";
  const lastSeen = live?.last_heartbeat_at ? formatAge(live.last_heartbeat_at) : "No recent report";
  const transferResult = transferResultNotice(ftp, framePipeline);
  const transferState = !hasPhotos ? "Optional" : !live?.online ? "Offline" : !photoTelemetryReady ? "Waiting for agent"
    : transferResult?.state === "failed" || ftp.last_error ? "Needs attention"
    : transferResult?.state === "published" ? "Published" : friendlyTransferState(ftp, connector);
  const activeWorkspaceTab = workspaceTabs.some(([id]) => id === state.workspaceTab) ? state.workspaceTab : "overview";
  if (activeWorkspaceTab !== state.workspaceTab) {
    state.workspaceTab = activeWorkspaceTab;
    try { localStorage.setItem(LAST_WORKSPACE_TAB_KEY, state.workspaceTab); } catch {}
  }
  const diagnosticFinished = ["complete", "partial", "failed"].includes(diagnostics.state);
  const retryPending = ftp.state === "failed" && Boolean(ftp.file);
  const uploadPercent = ftp.file ? Math.max(0, Math.min(100, Math.round(Number(ftp.percent || 0)))) : 0;
  const uploadQueue = Number(ftp.queue_count || 0);
  const uploadReady = Number(ftp.processed_count || 0);
  return `<div class="panel-head device-header">
      <div class="device-heading">
        <div class="device-title">
          <h2>${escapeHtml(displayName)}</h2>
          <span class="pill ${live?.online ? "online" : ""}">${agentHealth}</span>
        </div>
        <p class="device-caption">${live?.agent_version ? `${live.online ? "Agent" : "Last reported agent"} ${escapeHtml(reportedVersion)} · ` : ""}${live?.last_heartbeat_at ? "Last seen " : ""}${escapeHtml(lastSeen)}</p>
      </div>
      <div class="panel-actions">
        <span class="link-label">Encoder remote</span>
        <a class="icon-button link-action" href="${escapeAttr(remoteUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${escapeAttr(displayName)} encoder remote in a new tab" title="Open encoder remote">${OPEN_ICON}</a>
        <button class="icon-button link-action" type="button" data-copy-text="${escapeAttr(remoteUrl)}" aria-label="Copy ${escapeAttr(displayName)} encoder remote URL" title="Copy encoder link">${COPY_ICON}</button>
      </div>
    </div>

    <nav class="workspace-tabs" role="tablist" aria-label="Belabox tools">
      ${workspaceTabs.map(([id, label]) => `<button type="button" role="tab" id="workspace-tab-${id}" aria-controls="workspace-pane-${id}" aria-selected="${activeWorkspaceTab === id}" tabindex="${activeWorkspaceTab === id ? "0" : "-1"}" class="workspace-tab ${activeWorkspaceTab === id ? "active" : ""}" data-workspace-tab="${id}">${sectionIcon(id)}${label}</button>`).join("")}
    </nav>

    <div id="workspace-pane-overview" class="workspace-pane" role="tabpanel" aria-labelledby="workspace-tab-overview" data-workspace-pane="overview" ${activeWorkspaceTab === "overview" ? "" : "hidden"}>
    <section class="workspace-section status-workspace" aria-label="Encoder overview">
      <div class="encoder-strip" aria-label="Encoder status">
        ${statusTile("Device health", live?.online ? "Healthy" : "Offline", live?.online ? "good" : "warn")}
        ${statusTile("Remote access", live?.online ? remoteBelauiStatus(remoteBelaui) : "Offline", live?.online && remoteBelaui.state === "reachable" ? "good" : "")}
        ${statusTile("Photo transfer", hasPhotos ? transferState : "Not set up", !hasPhotos || !canAdjustPhotos ? "" : ftp.last_error || transferResult?.state === "failed" ? "warn" : "good")}
        ${statusTile("Stream safety", !hasPhotos ? "No photo uploads" : !canAdjustPhotos ? "Waiting" : streamSafetyLabel(ftp, chunkUploadKbps), !canAdjustPhotos ? "" : chunkRelayEnabled && chunkUploadKbps > 0 ? "good" : "warn")}
      </div>
      ${slowdown && slowdown.title !== "Ready" ? `<div class="insight-card ${slowdown.tone}">
        <div>
          <p class="eyebrow">${!live?.online ? "Connection" : slowdown.tone === "warn" ? "What is slowing things down?" : "Photo activity"}</p>
          <h3>${escapeHtml(slowdown.title)}</h3>
        </div>
        <p>${escapeHtml(slowdown.detail)}</p>
      </div>` : ""}
      <div class="option-list">
        <div class="option-row">
          <div><h3>${sectionIcon("agent")}Core agent</h3>
            <p class="hint">${updateAvailable ? "Agent update available." : live?.agent_version ? "Check for updates or repair your installation." : "Check the installed version over SSH."} FRAME includes ${escapeHtml(versionLabel(bundledAgentVersion))}.</p>
          </div>
          <button type="button" class="secondary" data-manage-agent ${agentInstallReady ? "" : "disabled"}>Manage agent</button>
        </div>
        <div class="option-row">
          <div><h3>${sectionIcon("photos")}Photo Transfer</h3><p class="hint">${hasPhotos ? `Camera FTP → ${escapeHtml(deliveryLabel)}${canAdjustPhotos && chunkRelayEnabled ? " · " + escapeHtml(formatUploadCap(chunkUploadKbps)) : ""}` : "Optional. Receive camera photos over local FTP and send them to FRAME."}</p></div>
          <button type="button" class="secondary" data-open-photos>${hasPhotos ? "Manage photos" : "Set up photos"}</button>
        </div>
      </div>
      <details class="nested-details" data-section="remote-details">
        <summary>${sectionIcon("encoder")}Encoder details<span class="setting-value">Device ID and remote link</span></summary>
        <dl>${rows([["Device ID", deviceId], ["Remote access", remoteUrl]])}</dl>
      </details>
    </section>
    </div>

    <div id="workspace-pane-photos" class="workspace-pane" role="tabpanel" aria-labelledby="workspace-tab-photos" data-workspace-pane="photos" ${activeWorkspaceTab === "photos" ? "" : "hidden"}>
    <section class="workspace-section photo-workspace" aria-labelledby="photo-transfer-title">
      <div class="workspace-heading">
        <div>
          <h3 id="photo-transfer-title">Photo Transfer</h3>
          <p class="hint">${hasPhotos ? `Camera FTP → ${deliveryLabel}` : "Receive photos from your camera over local FTP. Choose how the Belabox sends them to FRAME."}</p>
        </div>
        <span class="pill ${transferState === "Needs attention" ? "warn" : canAdjustPhotos ? "online" : ""}">${escapeHtml(transferState)}</span>
      </div>

      ${canAdjustPhotos ? `
      ${transferResult ? `<div class="transfer-result ${escapeAttr(transferResult.state)}" role="status">
        <strong>${escapeHtml(transferResult.title)}</strong><span>${escapeHtml(transferResult.detail)}</span>
        ${transferResult.relayConflict && connector ? '<button type="button" class="secondary" data-open-photo-repair>Review repair options</button>' : ""}
      </div>` : ""}

      <div class="pipeline-block">
        ${photoPipeline(ftp, preprocess, framePipeline)}
      </div>

      <div class="detail-grid transfer-grid">
        <div class="status-card live-upload-card">
          <div class="status-card-heading">
            <h3>Live Upload</h3>
            <span class="result-badge ${retryPending ? "warn" : ftp.file ? "running" : "neutral"}">${retryPending ? "Retry pending" : ftp.file ? "Uploading" : "Idle"}</span>
          </div>
          <div class="upload-file-row">
            <strong title="${escapeAttr(ftp.file || "No active upload")}">${escapeHtml(ftp.file || "No active upload")}</strong>
            <span>${ftp.file ? `${uploadPercent}%` : "Ready"}</span>
          </div>
          <progress max="100" value="${uploadPercent}" aria-label="Photo upload progress">${uploadPercent}%</progress>
          <div class="upload-meta">
            <span>${retryPending ? "Waiting to retry" : escapeHtml(formatBytes(Number(ftp.rate_bps || 0)) + "/s")}</span>
            <span>${uploadQueue} queued · ${uploadReady} ready${retryPending ? "" : " · ETA " + escapeHtml(transferEta(ftp))}</span>
          </div>
        </div>
        <div class="status-card">
          <h3>FRAME Processing</h3>
          <dl>${rows([
            ["State", !framePipeline.available ? "Unavailable" : Number(framePipeline.processing || 0) > 0 ? "Processing" : Number(framePipeline.queue_depth || 0) > 0 ? "Queued" : "Ready"],
            ["Queue", `${Number(framePipeline.queue_depth || 0)} waiting, ${Number(framePipeline.processing || 0)} processing`],
            ["Last published", framePipeline.last_publish_at ? `${framePipeline.last_publish_file || "Photo"} (${formatAge(framePipeline.last_publish_at)})` : "Waiting"],
          ])}</dl>
        </div>
      </div>

      ` : hasPhotos ? `<p class="hint status-card">${live?.online ? "Waiting for the Photo Agent to report its settings." : "This device is offline."} Live progress and transfer controls appear when the Photo Agent connects.</p>` : ""}

      ${hasPhotos ? `<form id="chunk-form" class="transfer-controls" data-form-baseline="${escapeAttr(transferBaseline)}">
        <div data-relay-profile ${chunkRelayEnabled && canAdjustPhotos ? "" : "hidden"}>
          <div class="section-head">
            <h3>Transfer profile</h3>
            <span data-profile-limit>${escapeHtml(formatUploadCap(chunkUploadKbps))}</span>
          </div>
          <div class="preset-row" aria-label="Transfer presets">
            ${transferPresetButtons(chunkSize, chunkParallel, chunkUploadKbps, canAdjustPhotos)}
          </div>
          <p class="hint">Use Protect Stream while live. Fast has no upload limit and can affect your stream.</p>
        </div>
        <details class="nested-details" data-section="advanced-transfer">
          <summary>${sectionIcon("transfer")}Advanced transfer settings<span class="setting-value">${canAdjustPhotos && chunkRelayEnabled ? "Bandwidth and connections" : deliveryLabel}</span><span class="pending-badge" data-pending-badge hidden>Unsaved</span></summary>
          <fieldset class="transport-mode-switch" ${needsDirectSetup || !canAdjustPhotos ? "hidden" : ""}>
            <legend>Delivery method</legend>
            <span class="mode-direct">Direct FTP</span>
            <label class="switch-control">
              <input id="photo-transport-mode" name="transport_mode" type="checkbox" role="switch" aria-label="Use Chunked Relay" ${chunkRelayEnabled ? "checked" : ""} ${canAdjustPhotos && !needsDirectSetup ? "" : "disabled"}>
              <span class="switch-track" aria-hidden="true"></span>
            </label>
            <span class="mode-chunked">Chunked Relay</span>
          </fieldset>
          ${needsDirectSetup ? '<p class="hint">To switch to Direct FTP, configure the server in Photo Agent setup first.</p>' : ""}
          <div data-relay-settings class="form-grid slider-grid" ${chunkRelayEnabled && canAdjustPhotos ? "" : "hidden"}>
            ${sliderControl("photo-chunk-size", "chunk_size_bytes", "Chunk size", 262144, chunkSizeMax, 262144, chunkSize, formatChunkSize)}
            ${sliderControl("photo-chunk-parallel", "chunk_parallel_uploads", "Parallel uploads", 1, 4, 1, chunkParallel, (value) => `${value} connection${Number(value) === 1 ? "" : "s"}`)}
            <label class="check-row wide"><input id="photo-upload-uncapped" name="upload_uncapped" type="checkbox" ${uploadUncapped ? "checked" : ""}>Uncapped upload</label>
            ${sliderControl("photo-chunk-kbps", "chunk_upload_kbps", "Upload cap", 64, 50000, 1, chunkUploadKbps > 0 ? chunkUploadKbps : 2000, formatUploadCap, uploadUncapped, "Uncapped")}
          </div>
          <p data-direct-hint class="hint" ${!chunkRelayEnabled && canAdjustPhotos ? "" : "hidden"}>Direct FTP sends photos to the configured server. Switch to Chunked Relay to set an upload cap.</p>
          <dl>${rows([
            ["Relay address", state.status.chunk_upload?.public_url_configured ? "Configured" : "Missing"],
            ["Photo Upload", state.status.chunk_upload?.photo_upload_configured ? "Configured" : "Missing token"],
            ["Upload route", ftp.egress_binding || "Waiting"],
          ])}</dl>
          <div class="actions">
            <button id="refresh-photo-module" class="secondary" type="button" ${live?.online ? "" : "disabled"}>Refresh Status</button>
          </div>
        </details>
        ${formCommitMarkup(displayName, canAdjustPhotos)}
      </form>` : ""}

      ${canAdjustPhotos ? `
      <details class="nested-details" data-section="photo-preparation">
        <summary>${sectionIcon("crop")}Photo preparation<span class="setting-value">${processing.enabled ? `${resizeEnabled ? formatPixelEdge(processing.long_edge_px) : "Original size"} · JPEG ${Number(processing.jpeg_quality)}%` : "Off"}</span><span class="pending-badge" data-pending-badge hidden>Unsaved</span></summary>
        <dl>${rows([["Processing", preprocess.status_text || preprocess.state || "Idle"], ["Ready to send", uploadReady]])}</dl>
        <form id="processing-form" class="form-grid processing-form" data-form-baseline="${escapeAttr(processingBaseline)}">
          <label class="constraint-toggle processing-master wide">
            <input id="photo-processing-enabled" name="enabled" type="checkbox" ${processing.enabled ? "checked" : ""}>
            <span><strong>Prepare images before transfer</strong><small>Auto-orient and encode using the selected constraints.</small></span>
          </label>
          <div class="processing-toggle-grid wide">
            <label class="constraint-toggle">
              <input id="photo-resize-enabled" name="resize_enabled" type="checkbox" ${resizeEnabled ? "checked" : ""} ${processing.enabled ? "" : "disabled"}>
              <span><strong>Resize dimensions</strong><small>Constrain the longest edge.</small></span>
            </label>
            <label class="constraint-toggle">
              <input id="photo-size-limit-enabled" name="size_limit_enabled" type="checkbox" ${sizeLimitEnabled ? "checked" : ""} ${processing.enabled ? "" : "disabled"}>
              <span><strong>Limit output size</strong><small>Reduce quality, then dimensions if needed.</small></span>
            </label>
          </div>
          <div class="processing-slider-grid wide">
            ${sliderControl("photo-long-edge", "long_edge_px", "Long edge", 800, 8000, 100, resizeEnabled ? processing.long_edge_px : 2400, formatPixelEdge, !processing.enabled || !resizeEnabled, "Original dimensions")}
            ${sliderControl("photo-max-output", "max_output_mb", "Maximum output", 1, 25, 0.5, sizeLimitEnabled ? processing.max_output_mb : 4, formatMaxOutput, !processing.enabled || !sizeLimitEnabled, "No limit")}
            ${sliderControl("photo-jpeg-quality", "jpeg_quality", "JPEG quality", 40, 100, 1, processing.jpeg_quality, (value) => `${value}%`, !processing.enabled, "Processing off")}
          </div>
          ${formCommitMarkup(displayName, live?.online)}
        </form>
      </details>

      ` : ""}

      <details class="nested-details" data-section="agent-setup" ${hasPhotos ? "" : "open"}>
        <summary>${sectionIcon("camera")}Photo Agent setup<span class="setting-value">${connector ? "Camera login and delivery" : "Install"}</span></summary>
        ${connector ? `<dl>${rows([
          ["Camera FTP", `${cameraFtp.username || connector.camera_username}@Belabox:${cameraFtp.port || state.status.ftp_connector?.camera_port || 2121}`],
          ["Managed folder", state.status.ftp_connector?.managed_upload_dir || "Agent workspace"],
        ])}</dl>
        <div class="actions"><button id="show-ftp-password" class="secondary" type="button" aria-controls="ftp-output" aria-expanded="false">Show Camera FTP Password</button></div>
        <pre id="ftp-output" hidden></pre>` : ""}
        <p class="hint">Chunked Relay uses FRAME Photo Upload. Only Direct FTP needs a remote FTP server.</p>
        <form id="ftp-form" class="form-grid">
          ${deliverySelect(setupMode)}
          ${directFtpFields(connector, setupMode)}
          ${connector ? `<p class="hint wide" data-destination="chunked_https" ${chunkRelayEnabled ? "" : "hidden"}>Repair restarts the Photo Agent and retries queued photos. FRAME checks each photo and replaces damaged chunks. Your queue stays on the BELABOX until delivery is confirmed.</p>` : ""}
          <label>Camera FTP username<input id="camera-ftp-user" name="camera_username" value="${escapeAttr(connector?.camera_username || state.status.ftp_connector?.camera_username || "framecam")}"></label>
          <label>Camera FTP password<input id="camera-ftp-password" name="camera_password" type="password" minlength="5" maxlength="128" autocomplete="new-password" placeholder="${connector ? "Keep current if blank" : "Generate if blank"}"></label>
          ${!agentInstallReady ? '<p class="hint wide">Enable Hybrid access in FRAME Setup to install the Photo Agent.</p>'
            : savedSsh ? '<p class="hint wide">Setup will use the SSH login saved for this device. You can change it under System → SSH Maintenance.</p>'
            : `<fieldset class="form-grid wide wizard-destination">
              <legend>SSH login for setup</legend>
              <label>Local IP or hostname<input id="photo-ssh-host" value="${escapeAttr(provisioned?.host || "")}" autocomplete="off" required></label>
              <label>SSH port<input id="photo-ssh-port" type="number" min="1" max="65535" value="22" required></label>
              <label>SSH username<input id="photo-ssh-user" value="user" autocomplete="username" required></label>
              <label>SSH password<input id="photo-ssh-password" type="password" autocomplete="current-password" required></label>
            </fieldset>`}
          <div class="actions wide">
            <button id="setup-ftp-connector" type="submit" ${agentInstallReady ? "" : "disabled"} title="${agentInstallReady ? "" : "Requires FRAME Hybrid mode and public WSS access"}">${setupButtonLabel}</button>
          </div>
        </form>
        <p id="photo-setup-output" role="status" hidden></p>
      </details>
    </section>
    </div>

    ${mixerInstalled ? `<div id="workspace-pane-mixer" class="workspace-pane" role="tabpanel" aria-labelledby="workspace-tab-mixer" data-workspace-pane="mixer" ${activeWorkspaceTab === "mixer" ? "" : "hidden"}>
    <section class="workspace-section mixer-workspace" aria-labelledby="video-mixer-title">
      <div class="workspace-heading">
        <div><p class="eyebrow">IRL+ Mixer</p><h3 id="video-mixer-title">Video Mixer</h3></div>
        <span class="pill ${mixerStatusTone}">${escapeHtml(mixerStatus)}</span>
      </div>
      <p class="hint">${mixerReachable ? "Open the mixer through FRAME from this device or a remote browser." : "The access link remains available and will reconnect when the mixer service is running."}</p>
      <div class="actions">
        <span class="link-label">Mixer remote</span>
        <a class="icon-button link-action" href="${escapeAttr(mixerUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${escapeAttr(displayName)} video mixer in a new tab" title="Open mixer">${OPEN_ICON}</a>
        <button class="icon-button link-action" type="button" data-copy-text="${escapeAttr(mixerUrl)}" aria-label="Copy ${escapeAttr(displayName)} video mixer URL" title="Copy ${escapeAttr(displayName)} video mixer URL">${COPY_ICON}</button>
      </div>
      <details class="nested-details" data-section="mixer-details">
        <summary>${sectionIcon("mixer")}Mixer details <span class="setting-value">Service and access link</span></summary>
        <dl>${rows([
          ["Service", mixerReachable ? "Available" : !live?.online ? "Device offline" : mixerStatus],
          ["Last checked", videoMixer.checked_at ? formatAge(videoMixer.checked_at) : "Waiting"],
          ["Mixer URL", mixerUrl],
        ])}</dl>
      </details>
    </section>
    </div>` : ""}

    <div id="workspace-pane-connections" class="workspace-pane" role="tabpanel" aria-labelledby="workspace-tab-connections" data-workspace-pane="connections" ${activeWorkspaceTab === "connections" ? "" : "hidden"}>
    <section class="workspace-section connections-workspace" aria-labelledby="connections-title">
      <div class="workspace-heading">
        <div><p class="eyebrow">Network</p><h3 id="connections-title">Available connections</h3></div>
        <span class="pill ${live?.online && Number(egress.healthy_lane_count || 0) > 0 ? "online" : ""}">${live?.online ? escapeHtml(egressSummary(egress)) : "Offline"}</span>
      </div>
      <div class="connection-lanes">
        ${live?.online ? egressLaneCards(egress, ftp) : '<p class="hint">Reconnect the Belabox to see its network connections.</p>'}
      </div>
      ${hasPhotos ? `<div class="status-card connection-summary">
        <h3>Stream protection</h3>
        <dl>${rows([
          ["Photo delivery", deliveryLabel],
          ["Upload limit", !canAdjustPhotos ? "Waiting for agent" : chunkRelayEnabled ? formatUploadCap(chunkUploadKbps) : "Direct FTP uses no relay limit"],
          ["Uploading on", canAdjustPhotos ? ftp.active_egress || "Idle" : "Waiting for agent"],
        ])}</dl>
      </div>` : ""}
      <details class="nested-details" data-section="connection-details">
        <summary>${sectionIcon("route")}Advanced connection details <span class="setting-value">Addresses and routing</span></summary>
        ${!live?.online ? '<p class="hint">Showing the last reported details.</p>' : ""}
        <dl>${rows([
          ...(Array.isArray(egress.lanes) ? egress.lanes : []).map((lane, index) =>
            [lane.name || lane.interface_name || friendlyLaneName(lane, index), lane.address || "Unavailable"]),
          ...(photoTelemetryReady && chunkRelayEnabled ? [
            ["Egress binding", ftp.egress_binding || "Waiting"],
            ["Chunk size", formatChunkSize(chunkSize)],
            ["Parallel uploads", chunkParallel],
          ] : []),
          ["Last heartbeat", live?.last_heartbeat_at ? formatAge(live.last_heartbeat_at) : "Waiting"],
        ])}</dl>
      </details>
    </section>
    </div>

    <div id="workspace-pane-diagnostics" class="workspace-pane" role="tabpanel" aria-labelledby="workspace-tab-diagnostics" data-workspace-pane="diagnostics" ${activeWorkspaceTab === "diagnostics" ? "" : "hidden"}>
    <section class="workspace-section diagnostics-workspace" data-section="network-diagnostics" aria-labelledby="diagnostics-title">
      <div class="workspace-heading">
        <div><p class="eyebrow">Diagnostics</p><h3 id="diagnostics-title">Network speed test</h3></div>
        <span class="pill ${diagnostics.state === "complete" ? "online" : diagnosticFinished ? "warn" : ""}">${escapeHtml(diagnosticStateLabel(diagnostics.state))}</span>
      </div>
      <p class="hint">Tests use uncapped bandwidth in both directions and can interrupt a live stream.</p>
      <form id="speed-test-form" class="form-grid">
        <fieldset class="diagnostic-target-selector wide">
          <legend>Test destination</legend>
          <label><input type="radio" name="diagnostic_target" value="internet" ${diagnostics.target !== "frame" ? "checked" : ""}><span><strong>Internet</strong><small>Cloudflare speed test</small></span></label>
          <label><input type="radio" name="diagnostic_target" value="frame" ${diagnostics.target === "frame" ? "checked" : ""}><span><strong>FRAME</strong><small>Your FRAME server</small></span></label>
        </fieldset>
        <label class="wide">Connection<select id="speed-test-interface" name="interface_name">${diagnosticInterfaceOptions(telemetry.network_interfaces, diagnostics.requested_interface)}</select></label>
        <details class="nested-details wide" data-section="test-settings">
          <summary>${sectionIcon("test")}Advanced test settings <span class="setting-value">Data size and parallel streams</span></summary>
          <div class="form-grid">
            ${sliderControl("speed-test-mib", "mib", "Data per direction", 1, Math.max(1, Math.floor((state.status.diagnostics?.max_upload_bytes || 67108864) / 1024 / 1024)), 1, Math.max(1, Math.round((diagnostics.bytes_per_direction || state.status.diagnostics?.upload_bytes || 8388608) / 1024 / 1024)), (value) => `${value} MiB`)}
            ${sliderControl("speed-test-parallel", "parallel", "Parallel streams", 1, 8, 1, state.status.diagnostics?.parallel_streams || 1, (value) => `${value} stream${Number(value) === 1 ? "" : "s"}`)}
          </div>
        </details>
        ${live?.online ? "" : '<p class="hint wide">Reconnect the Belabox to run a speed test.</p>'}
        <div class="actions wide"><button id="run-speed-test" class="install-action" type="submit" ${live?.online ? "" : "disabled"}>Run Interface Speed Test</button></div>
      </form>
      <pre id="speed-test-output" class="diagnostic-live-output" role="status">${diagnostics.state && diagnostics.state !== "complete" ? escapeHtml(diagnosticSummary(diagnostics)) : ""}</pre>
      ${diagnosticFinished || diagnostics.results?.length ? diagnosticResultsMarkup(diagnostics) : ""}
      ${relayProbeMarkup(relayHealth)}
    </section>
    </div>

    <div id="workspace-pane-system" class="workspace-pane" role="tabpanel" aria-labelledby="workspace-tab-system" data-workspace-pane="system" ${activeWorkspaceTab === "system" ? "" : "hidden"}>
    <section class="workspace-section system-workspace" aria-labelledby="system-title">
      <div class="workspace-heading">
        <h3 id="system-title">Agent and device settings</h3>
        ${updateAvailable ? '<span class="pill warn">Agent update available</span>' : ""}
      </div>
      <div class="agent-card">
        <div><strong>${sectionIcon("agent")}Core agent</strong><p class="hint">${!agentInstallReady ? "Enable Hybrid access in FRAME Setup to manage this agent." : "Check the device over SSH before updating, repairing or adding features."}</p></div>
        <dl>${rows([
          [live?.online ? "Installed version" : "Last reported", reportedVersion],
          ["Available in FRAME", versionLabel(bundledAgentVersion)],
        ])}</dl>
        <button type="button" data-manage-agent ${agentInstallReady ? "" : "disabled"}>Manage agent</button>
      </div>
      <div class="option-list">
        <details class="nested-details" data-section="device-identity">
          <summary>${sectionIcon("tag")}Device name<span class="setting-value">${escapeHtml(displayName)}</span></summary>
          <form id="device-name-form" class="form-grid">
            <label>Display name<input id="device-display-name" name="display_name" required maxlength="64" value="${escapeAttr(displayName)}"></label>
            <label>Device ID<input value="${escapeAttr(deviceId)}" readonly></label>
            <div class="actions wide"><button type="submit">Save Name</button></div>
          </form>
        </details>
        <details class="nested-details" data-section="ssh-maintenance">
          <summary>${sectionIcon("terminal")}SSH Maintenance<span class="setting-value">${savedSsh ? "Login saved" : "No saved login"}</span></summary>
      <p class="hint">SSH is only needed for agent repair, optional tool install, or reinstalling local services.</p>
      <dl>${rows([
        ["Saved login", savedSsh ? `${savedSsh.user}@${savedSsh.host}:${savedSsh.port}` : "Not saved"],
        ["Encrypted save", sshCredentialSaveEnabled() ? "Available" : "Disabled"],
      ])}</dl>
      <form id="repair-form" class="form-grid">
        <label>Belabox local IP<input id="pair-host" name="host" required autocomplete="off" value="${escapeAttr(savedSsh?.host || provisioned?.host || "")}"></label>
        <label>SSH port<input id="pair-port" name="port" type="number" min="1" max="65535" value="${escapeAttr(savedSsh?.port || 22)}"></label>
        <label>SSH username<input id="pair-user" name="user" required autocomplete="username" value="${escapeAttr(savedSsh?.user || "user")}"></label>
        <input id="pair-device-id" name="device_id" type="hidden" value="${escapeAttr(deviceId)}">
        <label>Password<input id="pair-password" name="password" type="password" autocomplete="current-password"></label>
        <label class="check-row wide"><input id="remember-ssh" name="remember_ssh" type="checkbox" ${sshCredentialSaveEnabled() ? "" : "disabled"}>Save encrypted SSH credential for future maintenance</label>
        <div class="actions wide">
          <button type="submit" ${agentInstallReady ? "" : "disabled"}>Review agent setup</button>
          ${savedSsh ? `<button id="forget-ssh" type="button">Forget Saved SSH</button>` : ""}
        </div>
      </form>
      <pre id="pair-output">${agentInstallReady ? (savedSsh ? "Saved SSH can be reused for installer jobs. Enter a password to use a new login." : "Enter SSH credentials when an installer or repair job needs local access.") : "Switch FRAME to Hybrid mode with public WSS access before repairing the Belabox agent."}</pre>
    </details>
    </div>
    <h3>Advanced options</h3>
    <div class="option-list">
    <details class="nested-details" data-section="telemetry">
      <summary>${sectionIcon("telemetry")}Device telemetry<span class="setting-value">CPU, memory, disk and temperature</span></summary>
      <dl>${rows([
        ["Hostname", telemetry.hostname || "Unknown"],
        ["Uptime", seconds(telemetry.uptime_seconds)],
        ["CPU load", Array.isArray(telemetry.cpu_load) ? telemetry.cpu_load.map((value) => Number(value).toFixed(2)).join(" / ") : "Unknown"],
        ["Memory", percent(telemetry.memory?.used_percent)],
        ["Disk", percent(telemetry.disk?.used_percent)],
        ["Temperature", telemetry.temperature_c == null ? "Unavailable" : `${telemetry.temperature_c} C`],
      ])}</dl>
    </details>

    <details class="nested-details" data-section="logs">
      <summary>${sectionIcon("logs")}Logs<span class="setting-value">Recent agent activity</span></summary>
      <pre id="logs">${escapeHtml(deviceLogs(deviceId))}</pre>
    </details>
    </div>

    <h3>Recovery and removal</h3>
    <div class="option-list">
    ${hasPhotos ? `<details class="nested-details" data-section="queue-recovery">
      <summary>${sectionIcon("recovery")}Photo queue recovery<span class="setting-value">${canAdjustPhotos ? `${uploadQueue} queued · ${uploadReady} ready` : "Waiting for agent"}</span></summary>
      ${connector && chunkRelayEnabled ? `<p class="hint">For a stuck relay transfer, repair the Photo Agent first. It retries queued photos without archiving them.</p>
      <div class="actions"><button class="secondary" type="button" data-open-photo-repair>Go to Photo Agent setup</button></div>` : ""}
      <p class="hint">${!live?.online ? "Reconnect this device to manage the photo queue." : queueResetAvailable ? "Archive pending photos on this Belabox. Transfer settings and photos already processing or uploading are preserved." : "Update the core agent to enable queue recovery."}</p>
      <div class="actions"><button class="danger" type="button" data-reset-photo-queue ${queueResetAvailable ? "" : "disabled"}>Reset Photo Queue</button></div>
    </details>` : ""}
    <details class="nested-details danger-zone" data-section="device-removal">
      <summary>${sectionIcon("remove")}Remove or uninstall<span class="setting-value">Requires confirmation</span></summary>
      <p class="hint">Uninstall stops the agent on this device and archives its photos and logs. Removing a device from FRAME only removes its pairing.</p>
      <div class="actions">
        <button class="danger" type="button" data-uninstall-agent="${escapeAttr(deviceId)}">Uninstall Agent</button>
        <button class="danger" type="button" data-remove-device="${escapeAttr(deviceId)}">Remove Device From FRAME</button>
      </div>
    </details>
      </div>
    </section>
    </div>`;
}

function formCommitMarkup(displayName, online) {
  return `<div class="form-commit wide" data-form-commit data-device-name="${escapeAttr(displayName)}" data-online="${online ? "true" : "false"}" data-tone="clean">
    <p aria-live="polite">
      <strong data-form-commit-title>Settings are up to date.</strong>
      <span data-form-commit-detail>Edits stay local until you apply them.</span>
    </p>
    <button class="install-action form-apply-button" data-form-apply type="submit" ${online ? "" : "disabled"} hidden>Apply changes to ${escapeHtml(displayName)}</button>
    <button class="secondary form-discard-button" data-discard-form type="button" hidden>Discard changes</button>
  </div>`;
}

async function handlePanelClick(event) {
  const workspaceTab = event.target.closest("[data-workspace-tab]");
  if (workspaceTab) return selectWorkspaceTab(workspaceTab.dataset.workspaceTab);
  const cancelWizard = event.target.closest("[data-wizard-cancel]");
  if (cancelWizard) return closeWizard();
  if (event.target.closest("[data-manage-agent]")) return manageAgent(elements.devicePanel.querySelector("#repair-form"));
  if (event.target.closest("[data-open-photo-repair]")) {
    selectWorkspaceTab("photos");
    const setup = elements.devicePanel.querySelector('details[data-section="agent-setup"]');
    setup.open = true;
    const summary = setup.querySelector("summary");
    summary.focus({ preventScroll: true });
    summary.scrollIntoView({ block: "start" });
    return;
  }
  if (event.target.closest("[data-open-photos]")) {
    selectWorkspaceTab("photos");
    elements.devicePanel.querySelector("#workspace-tab-photos")?.focus();
    return;
  }
  if (event.target.closest("[data-wizard-back]") && !state.panelLocked) return moveWizard(-1);
  const jobAction = event.target.closest("[data-job-action]");
  if (jobAction) return requestJobAction(jobAction.dataset.jobAction);
  if (event.target.closest("[data-job-close]")) return finishInstall();
  const wizardPreset = event.target.closest("[data-wizard-preset]");
  if (wizardPreset) return applyWizardPreset(wizardPreset.dataset.wizardPreset);
  const copy = event.target.closest("[data-copy-text]");
  if (copy) return copyToClipboard(copy);
  const preset = event.target.closest("[data-transfer-preset]");
  if (preset) return stageTransferPreset(preset.dataset.transferPreset, preset);
  const resetQueue = event.target.closest("[data-reset-photo-queue]");
  if (resetQueue) return resetPhotoQueue(resetQueue);
  const uninstall = event.target.closest("[data-uninstall-agent]");
  if (uninstall) return uninstallAgent(uninstall);
  const remove = event.target.closest("[data-remove-device]");
  if (remove) return removeProvisionedDevice(remove);
  const forgetSsh = event.target.closest("#forget-ssh");
  if (forgetSsh) return forgetSavedSsh(forgetSsh);
  const showFtpPassword = event.target.closest("#show-ftp-password");
  if (showFtpPassword) return showFtpCredentials(showFtpPassword);
  const discard = event.target.closest("[data-discard-form]");
  if (discard) return discardFormChanges(discard.closest("form"));
  const refresh = event.target.closest("#refresh-photo-module");
  if (refresh) {
    try {
      await sendPhotoCommand("photo_module_status", {}, undefined, refresh);
      showNotice("Photo status refreshed.", "success", { target: "#refresh-photo-module" });
    } catch (error) {
      showNotice(`Photo status refresh failed: ${error.message}`, "error", { target: "#refresh-photo-module" });
    }
  }
}

function handlePanelInput(event) {
  rememberFormInput(event);
  if (event.target.form?.id === "device-wizard" && state.wizardStep === 3) updateWizardPresets();
  updateFormPendingState(event.target.closest("#processing-form, #chunk-form"));
}

function handlePanelChange(event) {
  rememberFormInput(event);
  const form = event.target.closest("#processing-form, #chunk-form");
  if (event.target.matches("#photo-processing-enabled, #photo-resize-enabled, #photo-size-limit-enabled")) {
    updateProcessingControls(form);
  }
  if (event.target.matches("#setup-ftp-enabled")) elements.devicePanel.querySelector(".wizard-steps").innerHTML = wizardStepLabels();
  if (event.target.matches("#delivery-method")) updateDestination(event.target.form);
  const uncapped = event.target.closest("#photo-upload-uncapped");
  if (uncapped) updateUploadCapControl(uncapped);
  updateFormPendingState(form);
}

function handlePanelSubmit(event) {
  if (event.target.matches("#device-wizard")) return runWizardSubmit(event);
  if (event.target.matches("#device-name-form")) return runDeviceNameSubmit(event);
  if (event.target.matches("#repair-form")) return runRepairSubmit(event);
  if (event.target.matches("#ftp-form")) return runFtpSubmit(event);
  if (event.target.matches("#processing-form")) return runProcessingSubmit(event);
  if (event.target.matches("#chunk-form")) return runTransferSubmit(event);
  if (event.target.matches("#speed-test-form")) return runSpeedTestSubmit(event);
}

async function runDeviceNameSubmit(event) {
  const form = event.target.closest("#device-name-form");
  if (!form) return;
  event.preventDefault();
  const button = form.querySelector('button[type="submit"]');
  const resetButton = setButtonBusy(button, "Saving...");
  try {
    await fetchJson(`/belabox/api/devices/${encodeURIComponent(state.selectedDeviceId)}`, {
      ...postJson({ display_name: formValue(form, "device-display-name").trim() }),
      method: "PATCH",
    });
    showNotice("Device name saved.", "success", { target: "#device-name-form" });
    state.panelHoldKey = "";
    await refresh();
  } catch (error) {
    showNotice(`Device name failed: ${error.message}`, "error", { target: "#device-name-form", summary: "Device name could not be saved" });
  } finally {
    resetButton();
  }
}

async function runWizardSubmit(event) {
  event.preventDefault();
  const form = event.target;
  if (state.panelLocked || state.wizardJob) return;
  for (const input of form.querySelectorAll("input, select")) {
    state.formDraft[draftKey(input)] = input.type === "checkbox" ? input.checked : input.value;
  }
  if (state.wizardStep === 1) return checkWizardSsh(form);
  if (state.wizardStep === 3) {
    const photo = photoOptions();
    if (!photo.camera_username) return wizardFeedback(form, "Enter a camera FTP username.", true);
    if (photo.transfer_mode === "direct_ftp" && !photo.target_host) {
      return wizardFeedback(form, "Enter the FTP server address or choose FRAME Chunked Relay.", true);
    }
  }
  if (state.wizardStep === 4) return startInstall(form);
  moveWizard(1);
}

function runRepairSubmit(event) {
  event.preventDefault();
  manageAgent(event.target);
  const form = elements.devicePanel.querySelector("#device-wizard");
  if (form?.reportValidity()) form.requestSubmit();
}

async function runFtpSubmit(event) {
  const form = event.target.closest("#ftp-form");
  if (!form) return;
  event.preventDefault();
  await setupFtpConnector(form);
}

async function runSpeedTestSubmit(event) {
  const form = event.target.closest("#speed-test-form");
  if (!form) return;
  event.preventDefault();
  await runSpeedTest(form);
}

async function runProcessingSubmit(event) {
  const form = event.target.closest("#processing-form");
  if (!form) return;
  event.preventDefault();
  if (form.inert) return;
  form.inert = true;
  const applied = await applyPhotoProcessing(form);
  form.inert = false;
  if (!form.isConnected) return;
  if (applied) markFormApplied(form);
  else markFormApplyFailed(form, "Photo preparation settings were not applied.");
}

async function runTransferSubmit(event) {
  const form = event.target.closest("#chunk-form");
  if (!form) return;
  event.preventDefault();
  if (form.inert) return;
  form.inert = true;
  const applied = await applyPhotoTransport(state.selectedDeviceId, form);
  form.inert = false;
  if (!form.isConnected) return;
  if (applied) markFormApplied(form);
  else markFormApplyFailed(form, "Transfer settings were not applied.");
}

function showWizardStep(step) {
  state.wizardStep = step;
  elements.devicePanel.dataset.panelKey = "";
  state.panelHoldKey = ADD_DEVICE_ID;
  render();
  elements.devicePanel.focus();
}

function moveWizard(direction) {
  let step = state.wizardStep + direction;
  if (step === 3 && !wizardDraftChecked("setup-ftp-enabled")) step += direction;
  if (step < 4) delete state.formDraft[`${ADD_DEVICE_ID}:device-wizard:allow-replace`];
  showWizardStep(step);
}

function manageAgent(sshForm) {
  const device = pairedDevices().find((item) => item.device_id === state.selectedDeviceId);
  if (!device) return;
  resetWizard();
  state.wizardDevice = device;
  const prefix = `${ADD_DEVICE_ID}:device-wizard:`;
  state.formDraft[`${prefix}pair-display-name`] = device.display_name || device.device_id;
  state.formDraft[`${prefix}pair-device-id`] = device.device_id;
  for (const input of sshForm.querySelectorAll("input")) {
    state.formDraft[prefix + input.id] = input.type === "checkbox" ? input.checked : input.value;
  }
  clearSecrets(sshForm);
  state.selectedDeviceId = ADD_DEVICE_ID;
  showWizardStep(1);
}

function closeWizard(deviceId) {
  if (state.panelLocked) return;
  const devices = pairedDevices();
  const target = deviceId || state.wizardDevice?.device_id || readLastDeviceId();
  state.selectedDeviceId = devices.find((device) => device.device_id === target)?.device_id || devices[0]?.device_id || ADD_DEVICE_ID;
  writeLastDeviceId(state.selectedDeviceId);
  state.panelHoldKey = "";
  resetWizard();
  elements.devicePanel.dataset.panelKey = "";
  render();
}

function wizardFeedback(form, message, error = false) {
  const output = form.querySelector("#pair-output") || elements.devicePanel.querySelector("#pair-output");
  if (!output) return;
  output.hidden = false;
  output.textContent = message;
  output.classList.toggle("has-error", error);
}

async function checkWizardSsh(form) {
  const input = pairPayload(form);
  const editing = state.wizardDevice;
  const saved = editing && savedSshCredential(editing.device_id);
  if (!hybridReady()) return wizardFeedback(form, "Enable Hybrid access in FRAME Setup before connecting.", true);
  if (!input.display_name || !input.host || !input.user || (!input.password && !saved)) {
    return wizardFeedback(form, "Enter the device name, local address and SSH login.", true);
  }
  if (!/^[a-z0-9][a-z0-9_-]{1,63}$/.test(input.device_id)) {
    return wizardFeedback(form, "Use a device name with at least two characters, starting with a letter or number.", true);
  }
  if (!editing && (displayNameExists(input.display_name) || deviceIdExists(input.device_id) || hostExists(input.host))) {
    return wizardFeedback(form, "That device name or address is already in FRAME. Open the existing device and choose System → Manage agent, or enter a different name and address.", true);
  }
  if (saved && !input.password && (input.host !== saved.host || input.user !== saved.user || Number(input.port) !== Number(saved.port))) {
    return wizardFeedback(form, "Enter the SSH password when changing the saved address, port or username.", true);
  }
  const resetButton = setButtonBusy(form.querySelector("#check-ssh"), "Checking device…");
  state.panelLocked = true;
  form.inert = true;
  wizardFeedback(form, "Checking SSH access and installed agent version…");
  try {
    const result = await fetchJson("/belabox/api/ssh/check", postJson({ ...input, inspect_only: true }));
    if (!result.ok || !result.operation) throw new Error("FRAME could not verify this device. Check the login and try again.");
    if (result.installed_device_id && result.installed_device_id !== input.device_id) {
      const id = result.installed_device_id;
      const help = editing || deviceIdExists(id) ? "Select the matching device in FRAME." : `Use “${id}” as the device name and check again.`;
      throw new Error(`Found agent ${versionLabel(result.installed_version)} for “${id}”. ${help} Nothing has been changed.`);
    }
    state.wizardSshCheckResult = result;
    state.wizardSshCheckKey = sshCheckKey(form);
    showWizardStep(2);
  } catch (error) {
    wizardFeedback(form, `Device check failed. ${error.message}`, true);
  } finally {
    form.inert = false;
    state.panelLocked = false;
    resetButton();
  }
}

function photoOptions(form) {
  const value = (key, fallback) => form ? formValue(form, key, fallback) : wizardDraftValue(key, fallback);
  const mode = value("delivery-method", "chunked_https");
  const options = {
    transfer_mode: mode,
    camera_username: value("camera-ftp-user", "").trim(),
    camera_password: value("camera-ftp-password", ""),
  };
  if (mode === "direct_ftp") {
    options.target_host = value("ftp-target-host", "").trim();
    options.target_port = Number(value("ftp-target-port", 2121));
  } else if (!form) {
    options.chunk_size_bytes = Number(value("photo-chunk-size", TRANSFER_PRESETS.protect.chunk_size_bytes));
    options.chunk_parallel_uploads = Number(value("photo-chunk-parallel", 1));
    options.chunk_upload_kbps = wizardDraftChecked("photo-upload-uncapped") ? 0 : Number(value("photo-chunk-kbps", TRANSFER_PRESETS.protect.chunk_upload_kbps));
  }
  return options;
}

function updateDestination(form) {
  const mode = form.querySelector("#delivery-method").value;
  form.querySelectorAll("[data-destination]").forEach((section) => {
    section.hidden = section.disabled = section.dataset.destination !== mode;
  });
}

async function startInstall(form) {
  if (!state.wizardSshCheckKey || state.wizardSshCheckKey !== sshCheckKey(form)) {
    showWizardStep(1);
    return wizardFeedback(elements.devicePanel, "Check your connection again before installing.", true);
  }
  const payload = { ...pairPayload(form), guided: true, allow_replace: formChecked(form, "allow-replace") };
  if (wizardDraftChecked("setup-ftp-enabled")) payload.photo = photoOptions();
  const resetButton = setButtonBusy(form.querySelector("#pair-device"), "Starting…");
  state.panelLocked = true;
  form.inert = true;
  try {
    const job = await fetchJson("/belabox/api/pair/jobs", postJson(payload));
    beginInstallJob(job);
  } catch (error) {
    wizardFeedback(form, `Could not start the installation. ${error.message}`, true);
    await resumeInstall(payload.device_id);
  } finally {
    form.inert = false;
    state.panelLocked = false;
    resetButton();
  }
}

function jobActive(job) {
  return job?.status === "running" || job?.status === "paused";
}

function beginInstallJob(job) {
  clearWizardSecrets();
  state.selectedDeviceId = ADD_DEVICE_ID;
  state.wizardJob = job;
  showWizardStep(4);
  if (jobActive(job)) void pollPairJob(job.job_id);
}

async function resumeInstall(deviceId) {
  try {
    const { jobs } = await fetchJson("/belabox/api/pair/jobs");
    const active = jobs.find((job) => jobActive(job) && (!deviceId || job.device_id === deviceId));
    if (active && !state.wizardJob && (!state.wizardStep || deviceId)) beginInstallJob(active);
  } catch {
    // If discovery is offline, leave the current screen available.
  }
}

function renderInstallJob(job) {
  const steps = job.checklist || [];
  const complete = steps.filter((step) => ["done", "skipped", "rolled_back"].includes(step.state)).length;
  const actions = (job.actions || []).filter((key) => Object.hasOwn(JOB_ACTIONS, key));
  const confirmation = state.jobConfirmation;
  const actionLabels = job.recovering ? { retry: "Retry recovery", stop: "Stop recovery" } : JOB_ACTIONS;
  const title = {
    running: "Installation in progress", paused: "Your decision is needed", success: "Installation complete",
    stopped: "Installation stopped", rolled_back: "Changes rolled back", error: "Installation needs attention",
  }[job.status];
  const stateLabel = { pending: "Waiting", running: "In progress", done: "Done", failed: "Failed", skipped: "Skipped", rolled_back: "Restored" };
  const check = job.bundled_version ? job : state.wizardSshCheckResult || job;
  const pendingConnection = job.status === "success" && job.result?.control_status !== "connected";
  const prompt = {
    rollback: "Cancel setup and restore the previous FRAME agent files and services? Installed system packages will remain.",
    stop: job.recovering ? "Stop recovery? Some settings may still need to be restored. The backup will be kept." : "Stop setup and keep all completed changes on this device?",
  }[confirmation];
  return `<section class="wizard-step install-progress">
    <div class="section-head"><h3>${title}</h3><span>${complete} of ${steps.length} steps resolved</span></div>
    <progress aria-label="Installation progress" max="${steps.length || 1}" value="${complete}"></progress>
    ${check.bundled_version ? `<p class="hint">Agent before setup · ${escapeHtml(check.installed_version ? versionLabel(check.installed_version) : check.operation === "install" ? "Not installed" : "Unknown")} &nbsp; / &nbsp; Available in FRAME · ${escapeHtml(versionLabel(check.bundled_version))}</p>` : ""}
    <ol class="install-checklist">
      ${steps.map((step) => `<li data-state="${escapeAttr(step.state)}">
        <strong>${escapeHtml(step.label)}${step.optional ? ' <small>Optional</small>' : ""}</strong>
        <span>${escapeHtml(stateLabel[step.state] || step.state)}</span>
        ${step.detail && step.detail !== job.error && step.detail !== job.step ? `<p class="hint">${escapeHtml(step.detail)}</p>` : ""}
      </li>`).join("")}
    </ol>
    <p class="wizard-feedback ${job.error || state.jobNotice ? "has-error" : ""}" role="status">
      ${escapeHtml(state.jobNotice || job.error || (pendingConnection ? "Agent installed. FRAME is still waiting for a connection." : job.step))}
    </p>
    ${job.status === "running" && actions.length ? '<p class="hint">Stopping or rolling back waits for the active step to finish.</p>' : ""}
    ${job.status === "paused" && actions.length ? `<p class="hint">After 15 minutes without a response, ${job.recovering ? "recovery stops and the backup stays on the device." : "setup stops and keeps the completed changes."}</p>` : ""}
    ${job.status === "stopped" ? '<p class="hint">Completed changes were kept.</p>' : ""}
    ${job.status === "success" && photoInstalled(job) ? '<p>Find your camera login under Photo Transfer → Photo Agent setup → Show Camera FTP Password.</p>' : ""}
    ${job.status === "rolled_back" ? '<p class="hint">Installed system packages remain on the Belabox.</p>' : ""}
    ${prompt ? `<p>${prompt}</p>` : ""}
    <div class="actions">
      ${prompt ? `<button class="secondary" type="button" data-job-action="dismiss">Go back</button>
        <button class="danger" type="button" data-job-action="${confirmation}">${actionLabels[confirmation]}</button>` :
        actions.map((action) => `<button type="button" data-job-action="${action}" ${state.jobRequest ? "disabled" : ""} class="${action === "rollback" ? "danger" : action === "stop" ? "secondary" : ""}">${state.jobRequest === action ? "Requesting…" : actionLabels[action]}</button>`).join("")}
      ${!jobActive(job) || state.jobNotice ? `<button type="button" data-job-close>${job.status === "success" ? "Open device" : "Return to manager"}</button>` : ""}
    </div>
  </section>`;
}

function showJob(job) {
  const form = elements.devicePanel.querySelector("#device-wizard");
  if (!form) return;
  if (!job.actions?.includes(state.jobConfirmation)) state.jobConfirmation = "";
  state.wizardJob = job;
  const focused = document.activeElement?.dataset.jobAction;
  const markup = renderInstallJob(job);
  if (state.jobMarkup === markup) return;
  state.jobMarkup = markup;
  form.innerHTML = markup;
  if (focused) form.querySelector(`[data-job-action="${focused}"]`)?.focus({ preventScroll: true });
}

async function requestJobAction(action) {
  const job = state.wizardJob;
  if (!job || state.jobRequest) return;
  if (action === "dismiss") {
    state.jobConfirmation = "";
    return showJob(job);
  }
  if (!job.actions?.includes(action)) return;
  if (["rollback", "stop"].includes(action) && state.jobConfirmation !== action) {
    state.jobConfirmation = action;
    return showJob(job);
  }
  state.jobConfirmation = "";
  state.jobRequest = action;
  state.jobNotice = "";
  showJob(job);
  try {
    const next = await fetchJson(`/belabox/api/pair/jobs/${encodeURIComponent(job.job_id)}/action`, postJson({ action }));
    state.jobRequest = "";
    showJob(next);
  } catch (error) {
    state.jobRequest = "";
    state.jobNotice = `That choice could not be confirmed. ${error.message}`;
    showJob(job);
  }
}

async function pollPairJob(jobId) {
  while (state.wizardJob?.job_id === jobId && jobActive(state.wizardJob)) {
    await delay(1000);
    const before = state.wizardJob;
    if (before?.job_id !== jobId || !jobActive(before) || state.jobRequest) continue;
    try {
      const job = await fetchJson(`/belabox/api/pair/jobs/${encodeURIComponent(jobId)}`);
      if (before !== state.wizardJob || state.jobRequest) continue;
      state.jobNotice = "";
      showJob(job);
    } catch (error) {
      if (before !== state.wizardJob || state.jobRequest) continue;
      state.jobNotice = `Progress unavailable. Reconnecting… ${error.message}`;
      showJob(before);
    }
  }
}

function photoInstalled(job) {
  return job.checklist?.some(step => step.id === "photo" && step.state === "done");
}

async function finishInstall() {
  const job = state.wizardJob;
  if (!job || state.jobRequest) return;
  if (photoInstalled(job)) {
    for (const key of Object.keys(state.formDraft)) {
      if (key.startsWith(`${job.device_id}:ftp-form:`) || key.startsWith(`${job.device_id}:chunk-form:`)) delete state.formDraft[key];
    }
  }
  await refresh(true);
  closeWizard(job.device_id);
}

async function setupFtpConnector(form, deviceId = state.selectedDeviceId) {
  const output = elements.devicePanel.querySelector("#photo-setup-output");
  output.hidden = false;
  hideFtpCredentials();
  const button = form.querySelector("#setup-ftp-connector");
  if (!hybridReady()) {
    const message = "Photo Agent install and repair require FRAME Hybrid mode with public WSS access.";
    if (output) output.textContent = message;
    showNotice(message, "error", { target: `#${form.id}`, key: "photo-agent" });
    return;
  }
  const sshPayload = form.querySelector("#photo-ssh-host") ? {
    device_id: deviceId, host: formValue(form, "photo-ssh-host").trim(), port: Number(formValue(form, "photo-ssh-port")),
    user: formValue(form, "photo-ssh-user").trim(), password: formValue(form, "photo-ssh-password"),
  } : { device_id: deviceId };
  const repair = Boolean(ftpConnector(deviceId));
  const action = repair ? "Repairing Photo Agent" : "Installing Photo Agent";
  const resetButton = setButtonBusy(button, repair ? "Repairing..." : "Installing...");
  const ownsCriticalAction = beginCriticalAction(action, "Creating SSH job...");
  state.panelLocked = true;
  if (output) output.textContent = "Queued...";
  showNotice(`${action}...`, "busy");
  try {
    const payload = { ...sshPayload, ...photoOptions(form) };
    criticalActionStep(repair ? "Queueing Photo Agent repair" : "Queueing Photo Agent install job");
    const job = await fetchJson("/belabox/api/ftp-connector/jobs", postJson(payload));
    await pollFtpConnectorJob(job.job_id, output);
    const message = repair && payload.transfer_mode === "chunked_https"
      ? "Photo Agent restarted. Queued photos will retry automatically. Check Photo Transfer for delivery."
      : repair ? "Photo Agent repaired and tested." : "Photo Agent installed and tested.";
    output.textContent = repair ? message : "Photo Agent installed. Choose Show Camera FTP Password to see your camera login.";
    clearSecrets(form);
    clearTrackedFormDraft(form);
    delete state.formDraft[`${deviceId}:chunk-form:photo-transport-mode`];
    if (ownsCriticalAction) finishCriticalAction(message, "success");
    showNotice(message, "success", { target: `#${form.id}`, key: "photo-agent" });
    state.panelHoldKey = "";
    await refresh();
  } catch (error) {
    if (ownsCriticalAction) failCriticalAction(`Photo Agent setup failed: ${error.message}`);
    if (savedSshCredential(deviceId) && /SSH credentials|SSH Maintenance|Saved SSH/i.test(error.message)) openSshMaintenance(error.message);
    if (output) output.textContent = `Photo Agent setup failed: ${error.message}`;
    showNotice(`Photo Agent setup failed: ${error.message}`, "error", { target: `#${form.id}`, key: "photo-agent", summary: "Photo Agent setup failed" });
    if (!ownsCriticalAction) throw error;
  } finally {
    state.panelLocked = false;
    resetButton();
  }
}

function hideFtpCredentials() {
  const output = elements.devicePanel.querySelector("#ftp-output");
  const button = elements.devicePanel.querySelector("#show-ftp-password");
  if (!output || !button) return;
  output.textContent = "";
  output.hidden = true;
  button.setAttribute("aria-expanded", "false");
  button.textContent = "Show Camera FTP Password";
}

async function showFtpCredentials(button) {
  const deviceId = state.selectedDeviceId;
  const output = elements.devicePanel.querySelector("#ftp-output");
  if (!output.hidden) return hideFtpCredentials();
  button.disabled = true;
  try {
    const result = await fetchJson(`/belabox/api/devices/${encodeURIComponent(deviceId)}/ftp-connector`);
    if (!button.isConnected || !button.closest("details").open || state.workspaceTab !== "photos" || deviceId !== state.selectedDeviceId) return;
    output.textContent = ftpCredentialLines(result);
    output.hidden = false;
    button.setAttribute("aria-expanded", "true");
    button.textContent = "Hide Camera FTP Password";
  } catch (error) {
    showNotice(`Could not show FTP credentials: ${error.message}`, "error", { target: "#show-ftp-password", summary: "FTP credentials unavailable" });
  } finally {
    button.disabled = false;
  }
}

function ftpCredentialLines(result) {
  return [
    result.transfer_mode === "chunked_https" ? "Destination: FRAME Chunked Relay" :
      result.target_host ? `FRAME target: ${result.target_host}:${result.target_port}` : "",
    `Camera FTP: ${result.camera_ftp_username}@Belabox:${result.camera_ftp_port}`,
    `Camera FTP password: ${result.camera_ftp_password}`,
    `Managed upload folder: ${result.upload_dir}`,
  ].filter(Boolean).join("\n");
}

function stageTransferPreset(name, button) {
  const form = button.closest("#chunk-form");
  if (!form || !formChecked(form, "photo-transport-mode")) return;
  setTransferPreset(form, name);
  updateFormPendingState(form);
}

function updateTransferControls(form, current) {
  const relay = current.transfer_mode === "chunked_https";
  const online = form.querySelector("[data-form-commit]").dataset.online === "true";
  form.querySelector("[data-relay-profile]").hidden = !relay || !online;
  form.querySelector("[data-relay-settings]").hidden = !relay || !online;
  form.querySelector("[data-direct-hint]").hidden = relay || !online;
  form.querySelector("[data-profile-limit]").textContent = formatUploadCap(current.chunk_upload_kbps);
  const selected = selectedTransferPreset(current.chunk_size_bytes, current.chunk_parallel_uploads, current.chunk_upload_kbps);
  form.querySelectorAll("[data-transfer-preset]").forEach(button => {
    const active = selected === button.dataset.transferPreset;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

async function applyPhotoTransport(deviceId, form) {
  const resetButton = setButtonBusy(form.querySelector("[data-form-apply]"), "Applying…");
  const baseline = formBaseline(form);
  const { transfer_mode: mode, ...settings } = trackedFormSnapshot(form);
  try {
    if (mode === "chunked_https" && Object.keys(settings).some(key => settings[key] !== baseline[key])) {
      await sendPhotoCommand("photo_transport_config_set", settings, deviceId);
    }
    if (mode !== baseline.transfer_mode) {
      await sendPhotoCommand("photo_transfer_mode_set", { mode }, deviceId);
    }
    if (form.isConnected) showNotice("Transfer settings applied.", "success", { target: "#chunk-form", key: "photo-transfer", deviceId });
    return true;
  } catch (error) {
    showNotice(`Transfer update failed: ${error.message}`, "error", { target: "#chunk-form", key: "photo-transfer", summary: "Transfer settings could not be applied", deviceId });
    return false;
  } finally {
    resetButton();
  }
}

async function applyPhotoProcessing(form, deviceId = state.selectedDeviceId) {
  const payload = {
    enabled: form.querySelector("#photo-processing-enabled")?.checked === true,
    long_edge_px: form.querySelector("#photo-resize-enabled")?.checked === true ? Number(form.querySelector("#photo-long-edge")?.value || 2400) : 0,
    jpeg_quality: Number(form.querySelector("#photo-jpeg-quality")?.value || 92),
    max_output_mb: form.querySelector("#photo-size-limit-enabled")?.checked === true ? Number(form.querySelector("#photo-max-output")?.value || 4) : 0,
  };
  try {
    await sendPhotoCommand("photo_processing_config_set", payload, deviceId, form.querySelector("[data-form-apply]"));
    showNotice("Pre-transfer processing update requested.", "success", { target: "#processing-form" });
    return true;
  } catch (error) {
    showNotice(`Processing update failed: ${error.message}`, "error", { target: "#processing-form", summary: "Photo processing settings could not be applied" });
    return false;
  }
}

async function sendPhotoCommand(command, args, deviceId = state.selectedDeviceId, button = null) {
  if (!deviceId || deviceId === ADD_DEVICE_ID) throw new Error("Select a paired Belabox device first.");
  const resetButton = setButtonBusy(button, "Applying...");
  showNotice(`Sending ${command}...`, "busy");
  try {
    const queued = await fetchJson("/belabox/api/cmd/request", postJson({
      device_id: deviceId,
      command,
      args,
      confirm: command === "photo_queue_reset",
    }));
    const commandId = queued.command?.command_id;
    if (!commandId) {
      return queued.command;
    }
    const result = await pollCommandResult(commandId, null, COMMAND_POLL_INTERVAL_MS);
    if (result.status === "rejected" || result.error_message) {
      throw new Error(result.error_message || result.result_summary || `${command} failed.`);
    }
    await refresh();
    return result;
  } finally {
    resetButton();
  }
}

async function runSpeedTest(form) {
  const button = form.querySelector("#run-speed-test");
  const output = elements.devicePanel.querySelector("#speed-test-output");
  const mib = Math.max(1, Number(form.querySelector("#speed-test-mib")?.value || 8));
  const parallel = Math.max(1, Number(form.querySelector("#speed-test-parallel")?.value || 1));
  const target = form.querySelector('input[name="diagnostic_target"]:checked')?.value || "internet";
  const interfaceName = form.querySelector("#speed-test-interface")?.value || "all";
  const requestedAt = Date.now();
  const resetButton = setButtonBusy(button, "Running...");
  state.panelLocked = true;
  output.textContent = "Queued network speed test...";
  showNotice("Running Belabox interface speed test...", "busy");
  try {
    const queued = await fetchJson("/belabox/api/diagnostics/speed-test", postJson({
      device_id: state.selectedDeviceId,
      target,
      interface_name: interfaceName,
      bytes: Math.round(mib * 1024 * 1024),
      parallel,
    }));
    const result = await pollCommandResult(queued.command.command_id, output, 1000, 300);
    if (result.status === "rejected" || result.error_message) {
      throw new Error(result.error_message || result.result_summary || "Speed test failed.");
    }
    const completed = await waitForDiagnosticCompletion(requestedAt, output);
    output.textContent = completed ? diagnosticSummary(completed) : result.result_summary || "Speed test finished.";
    showNotice("Belabox interface speed test finished.", "success", { target: "#speed-test-form" });
  } catch (error) {
    output.textContent = `Speed test failed: ${error.message}`;
    showNotice(`Speed test failed: ${error.message}`, "error", { target: "#speed-test-form", summary: "Speed test failed" });
  } finally {
    state.workspaceTab = "diagnostics";
    try { localStorage.setItem(LAST_WORKSPACE_TAB_KEY, state.workspaceTab); } catch {}
    state.panelLocked = false;
    state.panelHoldKey = "";
    resetButton();
    try { await refresh(); } catch {}
  }
}

async function waitForDiagnosticCompletion(requestedAt, output) {
  let latest = null;
  for (let attempt = 0; attempt < 20; attempt += 1) {
    await refresh();
    latest = liveDevice(state.selectedDeviceId)?.telemetry?.network_diagnostics || null;
    if (latest && output) output.textContent = diagnosticSummary(latest);
    const startedAt = Date.parse(latest?.started_at || "");
    if (Number.isFinite(startedAt) && startedAt >= requestedAt - 2000 && ["complete", "partial", "failed"].includes(latest.state)) {
      return latest;
    }
    await delay(250);
  }
  return latest;
}

async function pollFtpConnectorJob(jobId, output) {
  for (;;) {
    const job = await fetchJson(`/belabox/api/ftp-connector/jobs/${encodeURIComponent(jobId)}`);
    renderJob(job, output);
    if (job.status === "success") return job.result;
    if (job.status === "error") throw new Error(job.error || "Photo Agent setup failed.");
    await delay(1000);
  }
}

async function pollCommandResult(commandId, output, intervalMs = 1000, maxAttempts = 90) {
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    await refresh();
    const diagnostic = liveDevice(state.selectedDeviceId)?.telemetry?.network_diagnostics;
    if (diagnostic && output) output.textContent = diagnosticSummary(diagnostic);
    const audit = await fetchJson("/belabox/api/commands");
    const result = (audit.commands || []).find((entry) => entry.type === "result" && entry.command_id === commandId);
    if (result) return result;
    await delay(intervalMs);
  }
  throw new Error("Timed out waiting for agent result.");
}

function renderJob(job, output) {
  const lines = (job.steps || []).map((step) => `${formatDate(step.at)}  ${step.message}`);
  if (job.status === "error" && job.error) lines.push(`Error: ${job.error}`);
  if (output) output.textContent = lines.join("\n");
  const pct = job.status === "success" ? 60 : job.status === "error" ? 100 : Math.min(55, 10 + (job.steps || []).length * 10);
  updateCriticalActionFromJob(job, pct);
}

async function removeProvisionedDevice(button) {
  const deviceId = button.dataset.removeDevice;
  if (!await confirmAction({
    title: "Remove Device From FRAME?",
    message: `${deviceId} will be removed from this manager. This does not uninstall the agent from the Belabox.`,
    confirmLabel: "Remove Device",
  })) return;
  const resetButton = setButtonBusy(button, "Removing...");
  try {
    await fetchJson(`/belabox/api/devices/${encodeURIComponent(deviceId)}`, { method: "DELETE" });
    state.selectedDeviceId = ADD_DEVICE_ID;
    showNotice("Device removed from FRAME.", "success", { key: "remove-device", deviceId });
    await refresh();
  } catch (error) {
    showNotice(`Remove failed: ${error.message}`, "error", { key: "remove-device", summary: "Device could not be removed" });
  } finally {
    resetButton();
  }
}

async function uninstallAgent(button) {
  const deviceId = button.dataset.uninstallAgent;
  if (!await confirmAction({
    title: "Uninstall Belabox Agent?",
    message: `FRAME services on ${deviceId} will be stopped and its local photo spool and logs will be archived.`,
    confirmLabel: "Uninstall Agent",
  })) return;
  const resetButton = setButtonBusy(button, "Uninstalling...");
  beginCriticalAction("Uninstalling Belabox Agent", "Preparing SSH uninstall...");
  state.panelLocked = true;
  try {
    criticalActionStep("Collecting SSH credentials");
    const sshPayload = pairPayload(elements.devicePanel, deviceId);
    criticalActionStep("Stopping FRAME services on the Belabox");
    const result = await fetchJson("/belabox/api/agent/remove", postJson({ ...sshPayload, purge: false }));
    finishCriticalAction(`${deviceId} agent uninstalled. ${result.summary || ""}`.trim(), "success");
    showNotice("Belabox agent uninstalled.", "success", { key: "uninstall-agent" });
    await refresh();
  } catch (error) {
    failCriticalAction(`Agent uninstall failed: ${error.message}`);
    showNotice(`Agent uninstall failed: ${error.message}`, "error", { key: "uninstall-agent", summary: "Agent uninstall failed" });
  } finally {
    state.panelLocked = false;
    resetButton();
  }
}

async function copyToClipboard(button) {
  const text = button.dataset.copyText || "";
  const copyKey = `copy:${state.selectedDeviceId}:${text}`;
  try {
    await writeClipboardText(text, button);
    window.FrameFeedback.clearIssue(copyKey);
    button.parentElement.querySelector(".copy-fallback")?.remove();
    window.FrameFeedback.notify("URL copied.", { tone: "success" });
  } catch {
    let fallback = button.parentElement.querySelector(".copy-fallback");
    if (!fallback) {
      fallback = document.createElement("input");
      fallback.className = "copy-fallback";
      fallback.readOnly = true;
      fallback.setAttribute("aria-label", "Select link to copy manually");
      button.parentElement.append(fallback);
    }
    fallback.value = text;
    fallback.focus({ preventScroll: true });
    fallback.select();
    window.FrameFeedback.issue(copyKey, {
      message: "Automatic copy was blocked. Select or press and hold the link beside its Copy button to copy it manually.",
      tone: "warning", summary: "Copy blocked", target: `#device-panel[data-panel-key="${CSS.escape(state.selectedDeviceId)}"] [data-copy-text="${CSS.escape(text)}"]`,
    });
  }
}

async function writeClipboardText(text, button) {
  if (!text) throw new Error("Copy unavailable");
  const previousFocus = document.activeElement;
  const host = button.closest("dialog[open]") || document.body;
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
    }
  }

  const temporary = document.createElement("textarea");
  temporary.value = text;
  temporary.readOnly = true;
  temporary.tabIndex = -1;
  temporary.style.position = "fixed";
  temporary.style.left = "-9999px";
  temporary.style.top = "0";
  temporary.style.opacity = "0";
  host.append(temporary);

  let copied = false;
  const onCopy = (event) => {
    if (!event.clipboardData) return;
    event.clipboardData.setData("text/plain", text);
    event.preventDefault();
    copied = true;
  };
  document.addEventListener("copy", onCopy, { once: true });
  try {
    temporary.focus({ preventScroll: true });
    temporary.select();
    temporary.setSelectionRange(0, text.length);
    if (document.execCommand("copy") && copied) return;
  } catch {
  } finally {
    document.removeEventListener("copy", onCopy);
    temporary.remove();
    if (previousFocus?.isConnected) previousFocus.focus?.({ preventScroll: true });
  }
  throw new Error("Copy unavailable");
}

async function forgetSavedSsh(button) {
  const deviceId = state.selectedDeviceId;
  if (!await confirmAction({
    title: "Forget Saved SSH Login?",
    message: `Future repair or uninstall work for ${deviceId} will require the SSH password again.`,
    confirmLabel: "Forget Login",
  })) return;
  const resetButton = setButtonBusy(button, "Forgetting...");
  try {
    await fetchJson(`/belabox/api/devices/${encodeURIComponent(deviceId)}/ssh-credential`, { method: "DELETE" });
    showNotice("Saved SSH credential removed.", "success", { target: "#forget-ssh" });
    await refresh();
  } catch (error) {
    showNotice(`Forget SSH failed: ${error.message}`, "error", { target: "#forget-ssh", summary: "Saved SSH login could not be removed" });
  } finally {
    resetButton();
  }
}

function pairPayload(form, deviceId) {
  return {
    host: formValue(form, "pair-host").trim(),
    port: formValue(form, "pair-port", 22),
    user: formValue(form, "pair-user", "user").trim(),
    password: formValue(form, "pair-password"),
    device_id: deviceId || (form?.id === "device-wizard" ? wizardDeviceId(form) : formValue(form, "pair-device-id").trim()),
    display_name: form?.id === "device-wizard" ? formValue(form, "pair-display-name").trim() : "",
    install_diagnostics: formChecked(form, "install-diagnostics"),
    enable_ssh_on_boot: formChecked(form, "enable-ssh-on-boot"),
    remember_ssh: formChecked(form, "remember-ssh"),
  };
}

function clearSecrets(scope) {
  scope.querySelectorAll('input[type="password"], textarea').forEach((input) => {
    input.value = "";
    delete state.formDraft[draftKey(input)];
  });
}

function clearWizardSecrets() {
  for (const id of ["pair-password", "camera-ftp-password"]) {
    delete state.formDraft[`${ADD_DEVICE_ID}:device-wizard:${id}`];
  }
}

async function resetPhotoQueue(button) {
  const deviceId = state.selectedDeviceId;
  if (!await confirmAction({
    title: "Reset Photo Queue?",
    message: "Pending photos will be moved into a reset archive on the Belabox. Transfer settings and active work are preserved.",
    confirmLabel: "Reset Queue",
  })) return;
  beginCriticalAction("Resetting Photo Queue", "Sending the signed reset command...");
  state.panelLocked = true;
  try {
    criticalActionStep("Archiving pending Belabox spool files");
    const result = await sendPhotoCommand("photo_queue_reset", {}, deviceId, button);
    finishCriticalAction(result.result_summary || "Photo queue reset completed.", "success");
    window.FrameFeedback.clearIssue(`action:${deviceId}:photo-queue`);
  } catch (error) {
    failCriticalAction(`Photo queue reset failed: ${error.message}`);
    showNotice(`Photo queue reset failed: ${error.message}`, "error", { target: "#chunk-form", key: "photo-queue", summary: "Photo queue could not be reset" });
  } finally {
    state.panelLocked = false;
  }
}

function formValue(form, id, fallback = "") {
  const input = form?.querySelector?.(`#${id}`);
  if (input) return input.value;
  if (form?.id === "device-wizard") return wizardDraftValue(id, fallback);
  return fallback;
}

function formChecked(form, id) {
  const input = form?.querySelector?.(`#${id}`);
  if (input) return input.checked === true;
  return form?.id === "device-wizard" ? wizardDraftChecked(id) : false;
}

function trackedFormSnapshot(form) {
  if (form?.id === "processing-form") {
    return {
      enabled: formChecked(form, "photo-processing-enabled"),
      long_edge_px: formChecked(form, "photo-resize-enabled") ? Number(formValue(form, "photo-long-edge", 2400)) : 0,
      jpeg_quality: Number(formValue(form, "photo-jpeg-quality", 92)),
      max_output_mb: formChecked(form, "photo-size-limit-enabled") ? Number(formValue(form, "photo-max-output", 4)) : 0,
    };
  }
  if (form?.id === "chunk-form" && !formChecked(form, "photo-transport-mode")) {
    // Hidden relay controls don't apply to a Direct FTP selection.
    return { ...formBaseline(form), transfer_mode: "direct_ftp" };
  }
  if (form?.id === "chunk-form" || form?.id === "device-wizard") {
    return {
      chunk_size_bytes: Number(formValue(form, "photo-chunk-size", 1048576)),
      chunk_parallel_uploads: Number(formValue(form, "photo-chunk-parallel", 1)),
      chunk_upload_kbps: formChecked(form, "photo-upload-uncapped") ? 0 : Number(formValue(form, "photo-chunk-kbps", 2000)),
      transfer_mode: formChecked(form, "photo-transport-mode") ? "chunked_https" : "direct_ftp",
    };
  }
  return null;
}

function formBaseline(form) {
  try {
    return JSON.parse(form?.dataset.formBaseline || "{}");
  } catch {
    return {};
  }
}

function updateFormPendingState(form, requestedTone = "") {
  const current = trackedFormSnapshot(form);
  if (!form || !current) return;
  const baseline = formBaseline(form);
  const count = Object.keys(current).filter((key) => current[key] !== baseline[key]).length;
  const pending = count > 0;
  const commit = form.querySelector("[data-form-commit]");
  if (!commit) return;
  const badge = form.querySelector("[data-pending-badge]") || form.closest("details")?.querySelector("[data-pending-badge]");
  if (form.id === "chunk-form") updateTransferControls(form, current);
  const apply = commit.querySelector("[data-form-apply]");
  const discard = commit.querySelector("[data-discard-form]");
  const title = commit.querySelector("[data-form-commit-title]");
  const detail = commit.querySelector("[data-form-commit-detail]");
  const displayName = commit.dataset.deviceName || "this Belabox";
  const tone = requestedTone || (pending ? "pending" : "clean");

  commit.dataset.tone = tone;
  if (badge) {
    badge.hidden = !pending;
    badge.textContent = `${count} unsaved`;
  }
  apply.hidden = !pending;
  apply.disabled = !pending || commit.dataset.online !== "true";
  discard.hidden = !pending;

  if (tone === "success") {
    title.textContent = "Changes applied.";
    detail.textContent = `${displayName} acknowledged these settings.`;
  } else if (tone === "error") {
    title.textContent = "Changes not applied.";
    detail.textContent = `Your edits are still here. Retry when ${displayName} is reachable.`;
  } else if (pending) {
    title.textContent = `${count} unapplied change${count === 1 ? "" : "s"}`;
    detail.textContent = `These settings have not been sent to ${displayName}.`;
  } else {
    title.textContent = "Settings are up to date.";
    detail.textContent = "Edits stay local until you apply them.";
  }
}

function clearTrackedFormDraft(form) {
  form?.querySelectorAll("input, textarea, select").forEach((input) => delete state.formDraft[draftKey(input)]);
}

function markFormApplied(form) {
  state.panelHoldKey = "";
  form.dataset.formBaseline = JSON.stringify(trackedFormSnapshot(form));
  clearTrackedFormDraft(form);
  updateFormPendingState(form, "success");
}

function markFormApplyFailed(form, message) {
  updateFormPendingState(form, "error");
  const detail = form.querySelector("[data-form-commit-detail]");
  if (detail) detail.textContent = message;
}

function discardFormChanges(form) {
  state.panelHoldKey = "";
  const baseline = formBaseline(form);
  if (form?.id === "processing-form") {
    form.querySelector("#photo-processing-enabled").checked = baseline.enabled === true;
    form.querySelector("#photo-resize-enabled").checked = Number(baseline.long_edge_px) > 0;
    form.querySelector("#photo-long-edge").value = String(Number(baseline.long_edge_px) || 2400);
    form.querySelector("#photo-jpeg-quality").value = String(Number(baseline.jpeg_quality) || 92);
    form.querySelector("#photo-size-limit-enabled").checked = Number(baseline.max_output_mb) > 0;
    form.querySelector("#photo-max-output").value = String(Number(baseline.max_output_mb) || 4);
  } else if (form?.id === "chunk-form") {
    form.querySelector("#photo-chunk-size").value = String(Number(baseline.chunk_size_bytes) || 1048576);
    form.querySelector("#photo-chunk-parallel").value = String(Number(baseline.chunk_parallel_uploads) || 1);
    form.querySelector("#photo-upload-uncapped").checked = Number(baseline.chunk_upload_kbps) <= 0;
    form.querySelector("#photo-chunk-kbps").value = String(Number(baseline.chunk_upload_kbps) || 2000);
    form.querySelector("#photo-transport-mode").checked = baseline.transfer_mode === "chunked_https";
  } else {
    return;
  }

  form.querySelectorAll('input[type="range"]').forEach(updateSliderValue);
  if (form.id === "processing-form") updateProcessingControls(form);
  if (form.id === "chunk-form") updateUploadCapControl(form.querySelector("#photo-upload-uncapped"));
  clearTrackedFormDraft(form);
  updateFormPendingState(form);
  showNotice("Unapplied changes discarded.", "ready", { target: `#${form.id}` });
}

function rememberFormInput(event) {
  const input = event.target;
  if (!input.matches?.("input, textarea, select")) return;
  holdCurrentPanelRender(event);
  state.formDraft[draftKey(input)] = input.type === "checkbox" ? input.checked : input.value;
  if (input.closest("#device-wizard") && ["pair-host", "pair-port", "pair-user", "pair-password", "pair-display-name"].includes(input.id)) {
    state.wizardSshCheckKey = "";
    state.wizardSshCheckResult = null;
  }
  if (input.matches('input[type="range"]')) updateSliderValue(input);
}

function restoreFormDraft() {
  elements.devicePanel.querySelectorAll("input, textarea, select").forEach((input) => {
    const key = draftKey(input);
    if (!(key in state.formDraft)) return;
    if (input.type === "checkbox") input.checked = Boolean(state.formDraft[key]);
    else if (input.type === "radio") input.checked = input.value === state.formDraft[key];
    else input.value = state.formDraft[key];
    if (input.type === "range") updateSliderValue(input);
  });
  const delivery = elements.devicePanel.querySelector("#delivery-method");
  if (delivery) updateDestination(delivery.form);
  if (state.selectedDeviceId === ADD_DEVICE_ID && state.wizardStep === 3) updateWizardPresets();
  elements.devicePanel.querySelectorAll("#processing-form, #chunk-form").forEach((form) => {
    if (form.id === "processing-form") updateProcessingControls(form);
    if (form.id === "chunk-form") updateUploadCapControl(form.querySelector("#photo-upload-uncapped"));
    updateFormPendingState(form);
  });
}

function rememberDetailsState(event) {
  const details = event.target;
  if (!details.matches?.("details[data-section]") || !details.isConnected) return;
  if (!details.open && details.dataset.section === "agent-setup") hideFtpCredentials();
  state.detailsOpen[detailKey(details)] = details.open;
}

function rememberCurrentDetailsState() {
  if (!elements.devicePanel.dataset.panelKey) return;
  elements.devicePanel.querySelectorAll("details[data-section]").forEach((details) => {
    state.detailsOpen[detailKey(details)] = details.open;
  });
}

function restoreDetailsState() {
  elements.devicePanel.querySelectorAll("details[data-section]").forEach((details) => {
    const key = detailKey(details);
    if (key in state.detailsOpen) details.open = state.detailsOpen[key];
  });
}

function draftKey(input) {
  const panelKey = input.closest("[data-panel-key]")?.dataset.panelKey || state.selectedDeviceId;
  const formId = input.closest("form")?.id || "panel";
  return `${panelKey}:${formId}:${input.id || input.name}`;
}

function detailKey(details) {
  return `${elements.devicePanel.dataset.panelKey || state.selectedDeviceId}:${details.dataset.section}`;
}

function panelHasEditableFocus() {
  const active = document.activeElement;
  return Boolean(active && elements.devicePanel.contains(active) && active.matches?.("input, textarea, select"));
}

function holdCurrentPanelRender(event) {
  if (!event.target.closest?.("input, textarea, select, [contenteditable='true']")) return;
  state.panelHoldKey = elements.devicePanel.dataset.panelKey || state.selectedDeviceId;
}

function panelRenderHeld(panelKey) {
  if (panelKey === ADD_DEVICE_ID) return state.panelHoldKey === panelKey || panelHasEditableFocus();
  return panelHasEditableFocus() || Boolean(elements.devicePanel.querySelector('#ftp-output:not([hidden]), #show-ftp-password:disabled, form[inert]'));
}

function setButtonBusy(button, label) {
  if (!button) return () => undefined;
  const original = button.dataset.originalLabel || button.textContent;
  button.dataset.originalLabel = original;
  button.textContent = label;
  button.disabled = true;
  button.classList.add("busy");
  return () => {
    button.textContent = button.dataset.originalLabel || original;
    button.disabled = false;
    button.classList.remove("busy");
  };
}

function ensureCriticalActionDialog() {
  if (document.getElementById("critical-action-modal")) return;
  document.body.insertAdjacentHTML("beforeend", `<div id="critical-action-modal" class="critical-action-modal hidden" role="dialog" aria-modal="true" aria-labelledby="critical-action-title">
    <section class="critical-action-card" tabindex="-1">
      <p class="eyebrow">SSH Maintenance</p>
      <h2 id="critical-action-title">Working</h2>
      <progress id="critical-action-progress" max="100" value="0"></progress>
      <p id="critical-action-status" class="critical-action-status">Starting...</p>
      <ol id="critical-action-steps" class="critical-action-steps"></ol>
      <div class="actions critical-action-actions">
        <button id="critical-action-close" type="button" class="secondary">Done</button>
      </div>
    </section>
  </div>`);
  document.getElementById("critical-action-close")?.addEventListener("click", () => {
    if (!criticalActionRunning()) closeCriticalAction();
  });
}

function ensureConfirmationDialog() {
  if (document.getElementById("confirmation-dialog")) return;
  document.body.insertAdjacentHTML("beforeend", `<dialog id="confirmation-dialog" class="confirmation-dialog" aria-labelledby="confirmation-title" aria-describedby="confirmation-message">
    <form method="dialog" class="confirmation-card">
      <p class="eyebrow">Confirm action</p>
      <h2 id="confirmation-title">Are you sure?</h2>
      <p id="confirmation-message"></p>
      <div class="actions confirmation-actions">
        <button type="submit" class="secondary" value="cancel">Cancel</button>
        <button id="confirmation-confirm" type="submit" class="danger" value="confirm">Confirm</button>
      </div>
    </form>
  </dialog>`);
}

function confirmAction({ title, message, confirmLabel }) {
  const dialog = document.getElementById("confirmation-dialog");
  if (!dialog?.showModal) return Promise.resolve(window.confirm(message));
  dialog.querySelector("#confirmation-title").textContent = title;
  dialog.querySelector("#confirmation-message").textContent = message;
  const confirmButton = dialog.querySelector("#confirmation-confirm");
  confirmButton.textContent = confirmLabel;
  dialog.returnValue = "cancel";
  dialog.showModal();
  confirmButton.focus();
  return new Promise((resolve) => dialog.addEventListener("close", () => resolve(dialog.returnValue === "confirm"), { once: true }));
}

function beginCriticalAction(title, status) {
  if (criticalActionRunning()) {
    criticalActionStep(status);
    return false;
  }
  state.criticalAction = {
    title,
    status,
    progress: 5,
    tone: "busy",
    running: true,
    steps: [{ at: new Date().toISOString(), message: status }],
  };
  document.body.classList.add("critical-action-active");
  setManagerInert(true);
  renderCriticalActionDialog();
  document.querySelector(".critical-action-card")?.focus();
  return true;
}

function criticalActionStep(message, progress = null) {
  const action = state.criticalAction;
  if (!action) return;
  action.status = message;
  if (progress !== null) action.progress = Math.max(action.progress || 0, progress);
  const last = action.steps[action.steps.length - 1]?.message;
  if (message && message !== last) action.steps.push({ at: new Date().toISOString(), message });
  action.steps = action.steps.slice(-30);
  renderCriticalActionDialog();
}

function updateCriticalActionFromJob(job, progress) {
  const action = state.criticalAction;
  if (!action) return;
  action.status = job.step || action.status;
  action.progress = progress;
  action.steps = (job.steps || []).map((step) => ({ at: step.at, message: step.message }));
  if (job.status === "error" && job.error) {
    action.tone = "error";
    action.steps.push({ at: new Date().toISOString(), message: `Error: ${job.error}` });
  }
  renderCriticalActionDialog();
}

function finishCriticalAction(message, tone = "success") {
  const action = state.criticalAction;
  if (!action) return;
  action.running = false;
  action.tone = tone;
  action.progress = 100;
  criticalActionStep(message, 100);
  renderCriticalActionDialog();
  document.getElementById("critical-action-close")?.focus();
}

function failCriticalAction(message) {
  finishCriticalAction(message, "error");
}

function closeCriticalAction() {
  state.criticalAction = null;
  document.body.classList.remove("critical-action-active");
  setManagerInert(false);
  renderCriticalActionDialog();
  elements.devicePanel.focus();
}

function setManagerInert(value) {
  document.querySelector(".topbar").inert = value;
  document.querySelector(".shell").inert = value;
}

function criticalActionRunning() {
  return state.criticalAction?.running === true;
}

function renderCriticalActionDialog() {
  const modal = document.getElementById("critical-action-modal");
  if (!modal) return;
  const action = state.criticalAction;
  modal.classList.toggle("hidden", !action);
  if (!action) return;
  modal.dataset.tone = action.tone || "busy";
  modal.querySelector("#critical-action-title").textContent = action.title || "Working";
  modal.querySelector("#critical-action-status").textContent = action.status || "Working...";
  modal.querySelector("#critical-action-progress").value = action.progress || 0;
  modal.querySelector("#critical-action-steps").innerHTML = (action.steps || [])
    .map((step) => `<li><span>${escapeHtml(formatDate(step.at))}</span>${escapeHtml(step.message)}</li>`)
    .join("");
  const close = modal.querySelector("#critical-action-close");
  close.hidden = action.running;
  close.disabled = action.running;
}

function blockCriticalNavigation(event) {
  if (!criticalActionRunning()) return;
  if (event.target.closest?.("#critical-action-modal")) return;
  const target = event.target.closest?.("a[href], button, input, select, textarea");
  if (!target) return;
  if (target.closest?.("#critical-action-modal")) return;
  event.preventDefault();
  event.stopPropagation();
  criticalActionStep("Finish the SSH action before leaving this page.");
}

function handleCriticalBeforeUnload(event) {
  if (!criticalActionRunning() && !jobActive(state.wizardJob)) return;
  event.preventDefault();
  event.returnValue = "";
}

function postJson(body) {
  return {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(body),
  };
}

function pairedDevices() {
  return state.status?.provisioning?.devices || [];
}

function liveDevices() {
  return state.status?.devices || [];
}

function liveDevice(deviceId) {
  return liveDevices().find((device) => device.device_id === deviceId);
}

function ftpConnector(deviceId) {
  return (state.status?.ftp_connectors || []).find((record) => record.device_id === deviceId);
}

function savedSshCredential(deviceId) {
  return (state.status?.ssh_credentials?.devices || []).find((record) => record.device_id === deviceId);
}

function sshCredentialSaveEnabled() {
  return state.status?.ssh_credentials?.save_enabled === true;
}

function openSshMaintenance(message) {
  selectWorkspaceTab("system");
  let section = elements.devicePanel.querySelector("#repair-form")?.closest("details");
  while (section) {
    section.open = true;
    section = section.parentElement?.closest("details");
  }
  const output = elements.devicePanel.querySelector("#pair-output");
  if (output) output.textContent = message;
  elements.devicePanel.querySelector("#pair-host")?.focus();
}

function ftpDefaultHost() {
  const value = state.status?.ftp_connector?.target_host || "";
  return value === "Not set" ? "" : value;
}

function ftpTargetHost(connector) {
  const value = (connector?.transfer_mode !== "chunked_https" && connector?.target_host) || ftpDefaultHost();
  return value === "Not set" || isLocalHost(value) ? "" : value;
}

function connectorStatus(connector, ftp) {
  if (ftp?.state || ftp?.status_text) return ftp.status_text || ftp.state;
  return connector ? "Installed" : "Not installed";
}

function applyWizardPreset(name) {
  setTransferPreset(elements.devicePanel.querySelector("#device-wizard"), name);
  updateWizardPresets();
}

function setTransferPreset(form, name) {
  const preset = TRANSFER_PRESETS[name];
  if (!preset || !form) return;
  setInputValue(form.querySelector("#photo-chunk-size"), preset.chunk_size_bytes);
  setInputValue(form.querySelector("#photo-chunk-parallel"), preset.chunk_parallel_uploads);
  setInputValue(form.querySelector("#photo-chunk-kbps"), preset.chunk_upload_kbps || 2000);
  const uncapped = form.querySelector("#photo-upload-uncapped");
  uncapped.checked = preset.chunk_upload_kbps <= 0;
  state.formDraft[draftKey(uncapped)] = uncapped.checked;
  updateUploadCapControl(uncapped);
}

function updateUploadCapControl(control) {
  const slider = control.closest("form")?.querySelector("#photo-chunk-kbps");
  if (!slider) return;
  if (!control.checked && Number(slider.value || 0) <= 0) setInputValue(slider, 2000);
  slider.disabled = control.checked;
  document.getElementById(`${slider.id}-value`).textContent = control.checked ? "Uncapped" : formatUploadCap(slider.value);
}

function updateProcessingControls(form) {
  if (!form) return;
  const enabled = form.querySelector("#photo-processing-enabled")?.checked === true;
  const resize = form.querySelector("#photo-resize-enabled");
  const sizeLimit = form.querySelector("#photo-size-limit-enabled");
  resize.disabled = !enabled;
  sizeLimit.disabled = !enabled;
  setSliderDisabled(form.querySelector("#photo-long-edge"), !enabled || !resize.checked, "Original dimensions");
  setSliderDisabled(form.querySelector("#photo-max-output"), !enabled || !sizeLimit.checked, "No limit");
  setSliderDisabled(form.querySelector("#photo-jpeg-quality"), !enabled, "Processing off");
}

function setSliderDisabled(slider, disabled, disabledLabel) {
  if (!slider) return;
  slider.disabled = disabled;
  const output = document.getElementById(`${slider.id}-value`);
  if (disabled) output.textContent = disabledLabel;
  else updateSliderValue(slider);
}

function setInputValue(input, value) {
  if (!input) return;
  input.value = String(value);
  state.formDraft[draftKey(input)] = input.type === "checkbox" ? input.checked : input.value;
  if (input.type === "range") updateSliderValue(input);
}

function sliderControl(id, name, label, min, max, step, value, formatter, disabled = false, disabledLabel = "") {
  const current = Number(state.selectedDeviceId === ADD_DEVICE_ID ? wizardDraftValue(id, value) : value);
  return `<label class="slider-control wide">${escapeHtml(label)}
    <span id="${escapeAttr(id)}-value">${escapeHtml(disabled ? disabledLabel : formatter(current))}</span>
    <input id="${escapeAttr(id)}" name="${escapeAttr(name)}" type="range" min="${min}" max="${max}" step="${step}" value="${escapeAttr(current)}" data-format="${escapeAttr(id)}" ${disabled ? "disabled" : ""}>
  </label>`;
}

function updateSliderValue(input) {
  const output = document.getElementById(`${input.id}-value`);
  if (!output) return;
  const value = Number(input.value || 0);
  if (input.id === "photo-chunk-size") output.textContent = formatChunkSize(value);
  else if (input.id === "photo-chunk-parallel") output.textContent = `${value} connection${value === 1 ? "" : "s"}`;
  else if (input.id === "photo-chunk-kbps") output.textContent = formatUploadCap(value);
  else if (input.id === "photo-long-edge") output.textContent = formatPixelEdge(value);
  else if (input.id === "photo-jpeg-quality") output.textContent = `${value}%`;
  else if (input.id === "photo-max-output") output.textContent = formatMaxOutput(value);
  else if (input.id === "speed-test-mib") output.textContent = `${value} MiB`;
  else if (input.id === "speed-test-parallel") output.textContent = `${value} stream${value === 1 ? "" : "s"}`;
}

function selectWorkspaceTab(tabName) {
  if (state.workspaceTab === "photos" && tabName !== "photos") hideFtpCredentials();
  state.workspaceTab = WORKSPACE_TABS.includes(tabName) ? tabName : "overview";
  try { localStorage.setItem(LAST_WORKSPACE_TAB_KEY, state.workspaceTab); } catch {}
  elements.devicePanel.querySelectorAll("[data-workspace-tab]").forEach((tab) => {
    const active = tab.dataset.workspaceTab === state.workspaceTab;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
  });
  elements.devicePanel.querySelectorAll("[data-workspace-pane]").forEach((pane) => {
    pane.hidden = pane.dataset.workspacePane !== state.workspaceTab;
  });
  state.panelHoldKey = "";
}

function handleWorkspaceTabKeydown(event) {
  const currentTab = event.target.closest?.("[data-workspace-tab]");
  if (!currentTab || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
  const tabs = [...elements.devicePanel.querySelectorAll("[data-workspace-tab]")];
  const currentIndex = tabs.indexOf(currentTab);
  if (currentIndex < 0) return;
  const nextIndex = event.key === "Home"
    ? 0
    : event.key === "End"
      ? tabs.length - 1
      : (currentIndex + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
  event.preventDefault();
  selectWorkspaceTab(tabs[nextIndex].dataset.workspaceTab);
  tabs[nextIndex].focus();
}

function updateWizardPresets() {
  const form = elements.devicePanel.querySelector("#device-wizard");
  if (!form) return;
  const uncapped = form.querySelector("#photo-upload-uncapped");
  if (!uncapped) return;
  updateUploadCapControl(uncapped);
  const settings = trackedFormSnapshot(form);
  const selected = selectedTransferPreset(settings.chunk_size_bytes, settings.chunk_parallel_uploads, settings.chunk_upload_kbps);
  form.querySelectorAll("[data-wizard-preset]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.wizardPreset === selected));
  });
}

function presetSummary(preset) {
  return `${formatChunkSize(preset.chunk_size_bytes)}, ${preset.chunk_parallel_uploads} connection${preset.chunk_parallel_uploads === 1 ? "" : "s"}, ${formatUploadCap(preset.chunk_upload_kbps)}`;
}

function wizardDeviceId(form) {
  const explicit = form?.querySelector("#pair-device-id")?.value.trim() || wizardDraftValue("pair-device-id", "");
  const displayName = form?.querySelector("#pair-display-name")?.value.trim() || wizardDraftValue("pair-display-name", "");
  const host = form?.querySelector("#pair-host")?.value.trim() || wizardDraftValue("pair-host", "");
  return sanitizeDeviceId(explicit || displayName || `belabox-${host.replace(/[^A-Za-z0-9]+/g, "-")}`);
}

function sanitizeDeviceId(value) {
  return String(value || "").toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 64);
}

function deviceIdExists(deviceId) {
  return pairedDevices().some((device) => device.device_id === deviceId);
}

function displayNameExists(displayName) {
  const normalized = String(displayName || "").trim().toLocaleLowerCase();
  return pairedDevices().some((device) => (device.display_name || device.device_id).toLocaleLowerCase() === normalized);
}

function hostExists(host) {
  const normalized = String(host || "").trim().toLowerCase();
  return pairedDevices().some((device) => String(device.host || "").trim().toLowerCase() === normalized);
}

function sshCheckKey(form) {
  return [
    form?.querySelector("#pair-host")?.value.trim() || wizardDraftValue("pair-host", ""),
    form?.querySelector("#pair-port")?.value || wizardDraftValue("pair-port", "22"),
    form?.querySelector("#pair-user")?.value.trim() || wizardDraftValue("pair-user", "user"),
    form?.querySelector("#pair-display-name")?.value.trim() || wizardDraftValue("pair-display-name", ""),
    wizardDeviceId(form),
  ].join("|");
}

function hybridReady() {
  return state.status?.frame?.mode === "HYBRID"
    && state.status?.control?.agent_install_ready === true;
}

function resetWizard() {
  state.wizardStep = 0;
  state.wizardSshCheckKey = "";
  state.wizardSshCheckResult = null;
  state.wizardDevice = null;
  state.wizardJob = null;
  state.jobNotice = "";
  state.jobMarkup = "";
  state.jobConfirmation = "";
  state.jobRequest = "";
  for (const key of Object.keys(state.formDraft)) {
    if (key.startsWith(`${ADD_DEVICE_ID}:device-wizard:`)) delete state.formDraft[key];
  }
}

function wizardDraftValue(id, fallback = "") {
  const key = `${ADD_DEVICE_ID}:device-wizard:${id}`;
  return key in state.formDraft ? state.formDraft[key] : fallback;
}

function wizardDraftChecked(id, fallback = false) {
  const key = `${ADD_DEVICE_ID}:device-wizard:${id}`;
  return key in state.formDraft ? state.formDraft[key] === true : fallback;
}

function formatChunkSize(value) {
  const bytes = Number(value || 0);
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(bytes % (1024 * 1024) ? 1 : 0)} MiB`;
  return `${Math.round(bytes / 1024)} KiB`;
}

function remoteAccessUrl(deviceId) {
  const path = `/belabox/remote?key=${encodeURIComponent(deviceId)}`;
  return publicAccessUrl(path);
}

function mixerAccessUrl(deviceId) {
  const path = `/belabox/mixer?key=${encodeURIComponent(deviceId)}`;
  return publicAccessUrl(path);
}

function publicAccessUrl(path) {
  try {
    return new URL(path, publicFrameOrigin()).href;
  } catch {
    return path;
  }
}

function publicFrameOrigin() {
  const configured = state.status?.control?.public_url || "";
  try {
    const url = new URL(configured || window.location.origin);
    if (url.protocol === "wss:") url.protocol = "https:";
    else if (url.protocol === "ws:") url.protocol = "http:";
    if (!isLocalHost(url.hostname)) url.protocol = "https:";
    return url.origin;
  } catch {
    return window.location.origin;
  }
}

function isLocalHost(hostname) {
  return ["localhost", "127.0.0.1", "::1", "[::1]"].includes(hostname);
}

function statusTile(label, value, tone = "neutral") {
  return `<div class="status-tile ${escapeAttr(tone)}"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`;
}

function transferPresetButtons(chunkSize, parallel, kbps, online) {
  const selected = selectedTransferPreset(chunkSize, parallel, kbps);
  return Object.entries(TRANSFER_PRESETS).map(([key, preset]) => {
    const active = selected === key ? " active" : "";
    const cap = preset.chunk_upload_kbps ? formatUploadCap(preset.chunk_upload_kbps) : "Uncapped";
    return `<button class="preset-button${active}" type="button" data-transfer-preset="${escapeAttr(key)}" ${online ? "" : "disabled"}>
      <strong>${escapeHtml(preset.label)}</strong>
      <span>${preset.chunk_parallel_uploads} stream${preset.chunk_parallel_uploads === 1 ? "" : "s"} &middot; ${escapeHtml(cap)}</span>
    </button>`;
  }).join("");
}

function selectedTransferPreset(chunkSize, parallel, kbps) {
  const match = Object.entries(TRANSFER_PRESETS).find(([, preset]) =>
    preset.chunk_size_bytes === chunkSize
      && preset.chunk_parallel_uploads === parallel
      && preset.chunk_upload_kbps === kbps,
  );
  return match ? match[0] : "";
}

function remoteBelauiStatus(value) {
  if (!value?.enabled) return "Disabled";
  if (value.state === "reachable") return "Available";
  if (value.state === "unreachable") return "Unreachable";
  return value.state || "Configured";
}

function friendlyTransferState(ftp, connector) {
  if (!connector && !ftp?.state) return "Needs setup";
  const stateName = String(ftp?.state || "").toLowerCase();
  if (ftp?.done || stateName === "complete" || stateName === "published") return "Sent to FRAME";
  if (stateName === "failed" || stateName === "error") return "Needs attention";
  if (stateName === "uploading") return "Uploading";
  if (["connecting", "preparing", "assembling"].includes(stateName)) return "Sending";
  if (stateName === "processing") return "Processing";
  if (stateName === "queued") return "Queued";
  if (stateName === "idle") return "Ready";
  return ftp?.status_text || stateName || "Waiting";
}

function streamSafetyLabel(ftp, kbps) {
  if (ftp?.transfer_mode !== "chunked_https" && ftp?.transport !== "chunked_https") return "Direct FTP";
  return kbps > 0 ? "Capped" : "Uncapped";
}

function slowdownSummary(live, connector, ftp, preprocess, egress, kbps) {
  if (!live?.online) return { tone: "warn", title: "Encoder offline", detail: "FRAME is waiting for the Belabox agent to reconnect." };
  if (!connector && !Object.keys(ftp).length) return null;
  if (ftp?.last_error) return { tone: "warn", title: "Last transfer needs attention", detail: transferErrorText(ftp.last_error) };
  if (String(preprocess?.state || "").toLowerCase() === "processing") return { tone: "busy", title: "Preparing images on the Belabox", detail: "Image resize/compression is active before upload begins." };
  if (ftp?.state === "uploading") {
    if ((ftp.transfer_mode || ftp.transport) !== "chunked_https") {
      return { tone: "busy", title: "Direct FTP upload in progress", detail: "The Chunked Relay upload limit does not apply to Direct FTP." };
    }
    const cap = kbps > 0 ? `Upload is capped at ${formatUploadCap(kbps)}.` : "Upload is uncapped and can compete with the live stream.";
    return { tone: kbps > 0 ? "good" : "warn", title: "Network upload is active", detail: cap };
  }
  if (Number(ftp?.queue_count || 0) > 0 && Number(ftp?.processed_count || 0) === 0) return { tone: "busy", title: "Waiting for upload-ready files", detail: "The Belabox is staging or processing photos before sending them." };
  if (egress?.lane_count && !egress.healthy_lane_count) return { tone: "warn", title: "No healthy egress lanes", detail: "The agent can see network interfaces, but none currently route cleanly to FRAME." };
  if (kbps === 0 && (ftp?.transfer_mode === "chunked_https" || ftp?.transport === "chunked_https")) return { tone: "warn", title: "Uploads are uncapped", detail: "Use Protect Stream while live to avoid starving SRTLA bitrate recovery." };
  return { tone: "good", title: "Ready", detail: "No current photo-transfer bottleneck is reported." };
}

function photoPipeline(ftp, preprocess, framePipeline) {
  const stages = ["Camera", "Prepared", "Sent to FRAME", "FRAME processing", "Published"];
  const stateName = String(ftp?.state || "").toLowerCase();
  const result = ftp?.last_result || {};
  const resultAt = Date.parse(result.at || "");
  const publishedAt = Date.parse(framePipeline?.last_publish_at || "");
  const published = result.file
    && framePipeline?.last_publish_file === result.file
    && Number.isFinite(resultAt)
    && Number.isFinite(publishedAt)
    && publishedAt >= resultAt;
  let active = -1;
  if (published) active = 4;
  else if (result.status === "completed") active = 3;
  else if (["connecting", "preparing", "uploading", "assembling", "complete"].includes(stateName)) active = 2;
  else if (Number(ftp?.processed_count || 0) > 0) active = 1;
  else if (stateName === "processing" || String(preprocess?.state || "").toLowerCase() === "processing") active = 1;
  else if (Number(ftp?.queue_count || 0) > 0 || stateName === "queued") active = 0;
  return `<ol class="pipeline">${stages.map((stage, index) => {
    const className = active < 0 ? "pending" : index < active ? "done" : index === active ? "active" : "pending";
    return `<li class="${className}"><span></span>${escapeHtml(stage)}</li>`;
  }).join("")}</ol>`;
}

function transferErrorText(error) {
  // Older agents include the gateway's error page or JSON body in telemetry.
  const match = /^chunk upload HTTP (\d{3})(?:\s*:\s*(.*))?/is.exec(error);
  if (!match) return error || "Retrying";
  const [, code, body] = match;
  if (body && !/[<>{}\[\]]/.test(body)) return `${body} (HTTP ${code})`;
  if (code === "409") return "The saved transfer conflicts with this upload (HTTP 409). The photo is queued for retry.";
  return `FRAME did not accept the upload (HTTP ${code}). Retrying.`;
}

function transferResultNotice(ftp, framePipeline) {
  const result = ftp?.last_result;
  if (!result?.file || !result.at) return null;
  const resultAt = Date.parse(result.at);
  const publishedAt = Date.parse(framePipeline?.last_publish_at || "");
  const failedAt = Date.parse(framePipeline?.last_quarantine_at || "");
  let state = result.status;
  let at = resultAt;
  let title = result.status === "failed" ? "Transfer failed" : "Sent to FRAME";
  let detail = result.status === "failed" ? `${result.file}: ${transferErrorText(result.error)}` : result.file;
  if (framePipeline?.last_quarantine_file === result.file && Number.isFinite(failedAt) && failedAt >= resultAt) {
    state = "failed";
    at = failedAt;
    title = "FRAME processing failed";
    detail = `${result.file}: ${framePipeline.last_error || "Moved to quarantine"}`;
  } else if (framePipeline?.last_publish_file === result.file && Number.isFinite(publishedAt) && publishedAt >= resultAt) {
    state = "published";
    at = publishedAt;
    title = "Published";
    detail = result.file;
  }
  const relayConflict = title === "Transfer failed" && /^chunk upload HTTP 409\b/i.test(result.error);
  if (relayConflict) title = "Relay conflict";
  return Number.isFinite(at) && Date.now() - at >= 0 && Date.now() - at <= 45000 ? { state, title, detail, relayConflict } : null;
}

function egressLaneCards(egress, ftp) {
  const lanes = Array.isArray(egress?.lanes) ? egress.lanes : [];
  if (!lanes.length) return `<p class="hint">Waiting for the agent to report its network connections.</p>`;
  const activeRoute = String(ftp?.active_egress || "").split(/\s+/);
  return `<div class="lane-grid">${lanes.map((lane, index) => {
    const stateName = lane.state === "healthy" ? "healthy" : lane.state === "unreachable" ? "offline" : "warn";
    const active = [lane.address, lane.name || lane.interface_name].some(value => value && activeRoute.includes(value));
    const label = active ? "Upload" : stateName === "healthy" ? "Ready" : stateName === "offline" ? "Down" : "Check";
    const badgeTone = active ? "running" : stateName === "healthy" ? "ok" : "warn";
    return `<article class="lane-card ${stateName}${active ? " active" : ""}">
      <div><strong>${escapeHtml(friendlyLaneName(lane, index))}</strong><span class="result-badge ${badgeTone}">${label}</span></div>
    </article>`;
  }).join("")}</div>`;
}

function friendlyLaneName(lane, index) {
  const name = String(lane?.name || lane?.interface_name || "");
  if (name.startsWith("eth")) return "Ethernet";
  if (name.startsWith("wlan")) return `Wi-Fi ${index + 1}`;
  return name || `Lane ${index + 1}`;
}

function egressSummary(value) {
  if (!value?.lane_count) return "Waiting";
  return `${value.healthy_lane_count || 0}/${value.lane_count} healthy`;
}

function relayProbeMarkup(health) {
  const lanes = Array.isArray(health?.lanes) ? health.lanes : [];
  const updatedAt = Date.parse(health?.updated_at || "");
  const hasSample = Number.isFinite(updatedAt);
  const stale = hasSample && Date.now() - updatedAt > 15000;
  const stateName = stale ? "stale" : health.state || "waiting";
  const healthy = stateName === "online";
  const label = stateName === "online" ? "Online" : stateName === "degraded" ? "Degraded" : stateName === "offline" ? "Offline" : stateName === "error" ? "Error" : stale ? "Stale" : "Waiting";
  const lowest = health?.rtt_ms != null && Number.isFinite(Number(health.rtt_ms)) ? `${Math.round(Number(health.rtt_ms))} ms` : "Unavailable";
  const probeTarget = health?.probe_host ? `${health.probe_host}:${health.probe_port || 443}` : "Waiting for agent";
  const relayTarget = health?.host ? `${health.host}:${health.port || 5000}/UDP` : "Waiting for catalog";

  return `<div class="relay-probe-block" aria-label="Continuous FRAME control-path probe">
    <div class="status-card-heading">
      <div><p class="eyebrow">Continuous check</p><h4>FRAME Control Path</h4></div>
      <span class="pill ${healthy ? "online" : stateName === "waiting" ? "" : "warn"}">${label}</span>
    </div>
    <dl>${rows([
      ["Lowest response", lowest],
      ["Sample age", hasSample ? formatAge(health.updated_at) : "Waiting"],
    ])}</dl>
    <p class="hint">This checks the remote control connection. Video traffic can take a different route.</p>
    <details class="nested-details" data-section="relay-probe">
      <summary>${sectionIcon("signal")}Advanced control path details <span class="setting-value">Targets and response times</span></summary>
      <div class="relay-probe-details">
        <dl>${rows([
          ["Probe target", health?.probe_host ? `${probeTarget}/TCP` : probeTarget],
          ["Relay destination", relayTarget],
          ["Reachable interfaces", `${Number(health?.reachable_lane_count || 0)}/${Number(health?.lane_count || lanes.length || 0)}`],
        ])}</dl>
        ${relayProbeLaneMarkup(lanes, stale)}
      </div>
    </details>
  </div>`;
}

function relayProbeLaneMarkup(lanes, stale) {
  if (!lanes.length) return `<p class="hint">Waiting for per-interface relay checks.</p>`;
  return `<div class="diagnostic-results" aria-label="Relay probe interface results">${lanes.map((lane, index) => {
    const stateName = stale ? "running" : lane.reachable === true ? "complete" : lane.reachable === false ? "failed" : "running";
    const badgeLabel = stale ? "Stale" : lane.reachable === true ? "Online" : lane.reachable === false ? "Offline" : "Waiting";
    const badgeTone = stateName === "complete" ? "ok" : stateName === "failed" ? "warn" : "running";
    return `<article class="diagnostic-result ${stateName}">
      <div class="diagnostic-result-head"><div><strong>${escapeHtml(friendlyLaneName(lane, index))}</strong><span>${escapeHtml(lane.interface_name || "Unknown")} · ${escapeHtml(lane.address || "No address")}</span></div><span class="result-badge ${badgeTone}">${badgeLabel}</span></div>
      <dl>${rows([
        ["Response", diagnosticMetric(lane.rtt_ms, "ms")],
        ["Error", lane.error || "None"],
      ])}</dl>
    </article>`;
  }).join("")}</div>`;
}

function formatUploadCap(value) {
  const kbps = Number(value || 0);
  if (kbps <= 0) return "Uncapped";
  return kbps >= 1000 ? `${(kbps / 1000).toFixed(kbps % 1000 ? 1 : 0)} Mbps` : `${kbps} kbps`;
}

function formatMaxOutput(value) {
  const mib = Number(value || 0);
  return mib > 0 ? `${mib.toFixed(Number.isInteger(mib) ? 0 : 1)} MiB` : "No limit";
}

function formatPixelEdge(value) {
  return `${Math.round(Number(value || 0)).toLocaleString()} px`;
}

function processingSettings(ftp) {
  const processing = ftp?.image_processing || {};
  return {
    enabled: processing.enabled === true,
    long_edge_px: nonNegativeNumber(processing.long_edge_px, 0),
    jpeg_quality: nonNegativeNumber(processing.jpeg_quality, 92) || 92,
    max_output_mb: nonNegativeNumber(processing.max_output_mb, 0),
    processor: processing.processor || "",
  };
}

function nonNegativeNumber(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

function diagnosticTargetLabel(diagnostics) {
  if (diagnostics?.target_name) return diagnostics.target_name;
  if (diagnostics?.target === "frame") return "FRAME endpoint";
  if (diagnostics?.target === "internet") return "External Internet";
  return "Not selected";
}

function diagnosticStateLabel(state) {
  return ({ preparing: "Preparing", running: "Running", complete: "Complete", partial: "Partially complete", failed: "Failed" })[state] || "Idle";
}

function diagnosticPhaseLabel(phase) {
  return ({
    route_check: "Checking route",
    latency: "Latency",
    download: "Download",
    upload: "Upload",
    complete: "Complete",
  })[phase] || "Waiting";
}

function diagnosticInterfaceOptions(interfaces, selected = "all") {
  const seen = new Set();
  const options = (Array.isArray(interfaces) ? interfaces : [])
    .filter((entry) => {
      if (entry?.family !== "IPv4" || !entry.name || !entry.address || String(entry.address).startsWith("169.254.") || seen.has(entry.name)) return false;
      seen.add(entry.name);
      return true;
    })
    .map((entry, index) => `<option value="${escapeAttr(entry.name)}" ${selected === entry.name ? "selected" : ""}>${escapeHtml(friendlyLaneName(entry, index))} · ${escapeHtml(entry.name)} · ${escapeHtml(entry.address)}</option>`)
    .join("");
  return `<option value="all" ${selected === "all" || !selected ? "selected" : ""}>All connections, one at a time</option>${options}`;
}

function diagnosticResultsMarkup(diagnostics) {
  const results = Array.isArray(diagnostics?.results) ? diagnostics.results : [];
  if (!results.length) return `<p class="hint">No interface results yet.</p>`;
  return `<div class="section-head">
    <h4>${escapeHtml(diagnosticTargetLabel(diagnostics))} results</h4>
    <span>${Number(diagnostics.parallel || 1)} stream${Number(diagnostics.parallel || 1) === 1 ? "" : "s"} · ${escapeHtml(formatBytes(Number(diagnostics.bytes_total || 0)))}</span>
  </div>
  <div class="diagnostic-results" aria-label="Interface speed test results">${results.map((result, index) => {
    const stateName = result.state === "complete" ? "complete" : result.state === "failed" ? "failed" : "running";
    const badgeLabel = stateName === "complete" ? "OK" : stateName === "failed" ? "Warn" : "Testing";
    const badgeTone = stateName === "complete" ? "ok" : stateName === "failed" ? "warn" : "running";
    return `<article class="diagnostic-result ${stateName}">
      <div class="diagnostic-result-head"><div><strong>${escapeHtml(friendlyLaneName(result, index))}</strong><span>${escapeHtml(result.interface_name || "Unknown")} · ${escapeHtml(result.address || "No address")}</span></div><span class="result-badge ${badgeTone}">${badgeLabel}</span></div>
      <dl>${rows([
        ["Latency", diagnosticMetric(result.latency_ms, "ms")],
        ["Download", diagnosticMetric(result.download_mbps, "Mbps")],
        ["Upload", diagnosticMetric(result.upload_mbps, "Mbps")],
        ["Status", result.state === "complete" ? "Complete" : result.state === "failed" ? "Failed" : diagnosticPhaseLabel(diagnostics.current_phase)],
      ])}</dl>
      ${result.error ? `<p>${escapeHtml(result.error)}</p>` : ""}
    </article>`;
  }).join("")}</div>`;
}

function diagnosticMetric(value, unit) {
  return value !== null && value !== undefined && Number.isFinite(Number(value)) ? `${Number(value)} ${unit}` : "Waiting";
}

function diagnosticSummary(diagnostics) {
  if (!diagnostics?.state) return "Run a per-interface Internet or FRAME endpoint test.";
  const total = Number(diagnostics.bytes_total || 0);
  const completed = Number(diagnostics.bytes_completed ?? diagnostics.bytes_sent ?? 0);
  const pct = total ? `${Math.round((completed / total) * 100)}%` : "0%";
  const lines = [
    `${diagnosticStateLabel(diagnostics.state)}: ${diagnosticTargetLabel(diagnostics)}`,
    `${pct} (${formatBytes(completed)} / ${formatBytes(total)})`,
    diagnostics.current_interface ? `${diagnostics.current_interface}: ${diagnosticPhaseLabel(diagnostics.current_phase)}` : `${diagnostics.parallel || 1} stream${Number(diagnostics.parallel || 1) === 1 ? "" : "s"}`,
  ];
  for (const result of Array.isArray(diagnostics.results) ? diagnostics.results : []) {
    if (result.state === "complete") lines.push(`${result.interface_name}: ${result.download_mbps} Mbps down / ${result.upload_mbps} Mbps up / ${result.latency_ms} ms`);
    if (result.state === "failed") lines.push(`${result.interface_name}: failed · ${result.error || "Unknown error"}`);
  }
  if (diagnostics.error) lines.push(`Error: ${diagnostics.error}`);
  return lines.join("\n");
}

function transferEta(ftp) {
  const total = Number(ftp?.size_bytes || 0);
  const sent = Number(ftp?.sent_bytes || 0);
  const rate = Number(ftp?.rate_bps || 0);
  if (!total || !sent || !rate || sent >= total) return "Unknown";
  const secondsLeft = Math.ceil((total - sent) / rate);
  return secondsLeft < 60 ? `${secondsLeft}s` : `${Math.ceil(secondsLeft / 60)}m`;
}

function formatBytes(value) {
  const bytes = Number(value || 0);
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)} MiB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KiB`;
  return `${bytes} B`;
}

function deviceLogs(deviceId) {
  const logs = (state.logs?.logs || []).filter((line) => line.includes(`${deviceId}:`));
  return logs.length ? logs.join("\n") : "No logs collected yet.";
}

async function fetchJson(url, options) {
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    ...options,
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || `Request failed (${response.status})`);
  return payload;
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function rows(items) {
  return items.map(([key, value]) => `<dt>${escapeHtml(key)}</dt><dd>${escapeHtml(value ?? "Unknown")}</dd>`).join("");
}

function formatDate(value) {
  if (!value) return "Never";
  const time = new Date(value);
  return Number.isNaN(time.getTime()) ? "Unknown" : time.toLocaleString();
}

function formatAge(value) {
  const secondsAgo = Math.max(0, Math.round((Date.now() - Date.parse(value)) / 1000));
  return secondsAgo < 60 ? `${secondsAgo}s ago` : `${Math.round(secondsAgo / 60)}m ago`;
}

function seconds(value) {
  if (!Number.isFinite(Number(value))) return "Unknown";
  const total = Number(value);
  return `${Math.floor(total / 3600)}h ${Math.floor((total % 3600) / 60)}m`;
}

function percent(value) {
  return Number.isFinite(Number(value)) ? `${value}%` : "Unknown";
}

function showNotice(message, tone = "ready", options = {}) {
  if (!message || message === "Ready" || message === "Loading" || tone === "busy") return;
  const deviceId = options.deviceId || state.selectedDeviceId;
  const scope = `#device-panel[data-panel-key="${CSS.escape(deviceId)}"]`;
  const target = options.target && options.target !== "#device-panel" ? `${scope} ${options.target}` : scope;
  const key = `action:${deviceId}:${options.key || options.target || "device"}`;
  if (tone === "error" || tone === "warning") {
    window.FrameFeedback.issue(key, {
      message, tone, summary: options.summary || "Belabox action needs attention", target,
    });
  } else {
    window.FrameFeedback.clearIssue(key);
    window.FrameFeedback.notify(message, { tone: tone === "success" ? "success" : "info" });
  }
}

function readLastDeviceId() {
  try {
    return localStorage.getItem(LAST_DEVICE_KEY) || "";
  } catch {
    return "";
  }
}

function readWorkspaceTab() {
  try {
    const stored = localStorage.getItem(LAST_WORKSPACE_TAB_KEY) || "";
    return WORKSPACE_TABS.includes(stored) ? stored : "overview";
  } catch {
    return "overview";
  }
}

function writeLastDeviceId(deviceId) {
  if (!deviceId || deviceId === ADD_DEVICE_ID) return;
  try {
    localStorage.setItem(LAST_DEVICE_KEY, deviceId);
  } catch {}
}

function initializeTheme() {
  setThemeMode(readStoredTheme(), false);
}

function toggleTheme() {
  setThemeMode(document.documentElement.dataset.theme === "day" ? "night" : "day", true);
}

function setThemeMode(nextMode, persist) {
  const mode = nextMode === "day" ? "day" : "night";
  document.documentElement.dataset.theme = mode;
  document.documentElement.dataset.themeMode = mode;
  document.body.classList.toggle("theme-day", mode === "day");
  window.FrameTheme?.apply(mode);
  const nextLabel = mode === "day" ? "Switch to night mode" : "Switch to day mode";
  elements.themeToggle.setAttribute("aria-label", nextLabel);
  elements.themeToggle.title = nextLabel;
  elements.themeToggle.setAttribute("aria-pressed", String(mode === "day"));
  if (persist) {
    try { localStorage.setItem(THEME_MODE_KEY, mode); } catch {}
    window.FrameTheme?.saveMode?.(mode);
  }
}

function readStoredTheme() {
  try {
    const stored = localStorage.getItem(THEME_MODE_KEY)
      || localStorage.getItem(LEGACY_PORTAL_THEME_KEY)
      || COMPAT_THEME_KEYS.map((key) => localStorage.getItem(key)).find(Boolean);
    if (stored === "day" || stored === "night") return stored;
  } catch {}
  return "night";
}

function handleThemeStorageChange(event) {
  if (!THEME_STORAGE_KEYS.has(event.key)) return;
  setThemeMode(readStoredTheme(), false);
}

function escapeAttr(value) {
  return escapeHtml(value);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
