type InstallPart = "core" | "photo";

// A timed-out SSH client can leave an installer running. Background agents must close fd 9.
export const installLockScript = String.raw`
if command -v flock >/dev/null 2>&1; then
  install_lock="$HOME/.frame-belabox-agent.install.lock"
  if [ -L "$install_lock" ] || { [ -e "$install_lock" ] && [ ! -f "$install_lock" ]; }; then
    echo unsafe_install_lock >&2
    exit 51
  fi
  exec 9>>"$install_lock"
  lock_wait=0
  until flock -n 9; do
    if [ "$lock_wait" -ge 60 ]; then echo install_still_running >&2; exit 52; fi
    sleep 1
    lock_wait=$((lock_wait + 1))
  done
fi
`;

// Snapshots live beside the installation. Nothing below walks the photo spool or log directories.
function paths(id: string): string {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    throw new Error("Expected a random install UUID");
  }
  return String.raw`set -eu
umask 077
fail() { echo "$1" >&2; exit 51; }
case "$HOME" in /*?*) ;; *) fail invalid_agent_home ;; esac
${installLockScript}
root="$HOME/.frame-belabox-snapshots"
run="$root/${id}"
check_dir() {
  [ ! -L "$1" ] && { [ ! -e "$1" ] || [ -d "$1" ]; } || fail unsafe_agent_directory
}
check_dir "$root"
check_dir "$run"
`;
}

function common(id: string, part: InstallPart, passwordB64: string): string {
  if (part !== "core" && part !== "photo") throw new Error("Invalid installer stage");
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(passwordB64)) throw new Error("Invalid encoded SSH password");
  return paths(id) + String.raw`part=${part}
snap="$run/$part"
app="$HOME/.frame-belabox-agent"
system_dir=/etc/systemd/system
user_dir="$HOME/.config/systemd/user"
for dir in "$snap" "$app" "$app/photo-agent" "$app/ftp-connector" "$HOME/.config" "$HOME/.config/systemd" "$user_dir" "$system_dir"; do
  check_dir "$dir"
done
check_file() {
  [ ! -L "$1" ] && { [ ! -e "$1" ] || [ -f "$1" ]; } || fail unsafe_agent_file
}
if [ "$part" = core ]; then
  files="belabox-agent.mjs agent.env package.json package-lock.json"
  services="agent"
  check_dir "$app/node_modules"
  check_file "$app/photo-agent/photo-agent.env"
else
  files="photo-agent/photo-agent.py photo-agent/photo-agent.env photo-config.json"
  services="photo-agent ftp-connector"
fi
include_photo() {
  files="$files photo-agent/photo-agent.env"
  services="$services photo-agent"
}
sudo_run() {
  if [ "$(id -u)" = 0 ]; then "$@"; return; fi
  if sudo -n true 2>/dev/null; then sudo -n "$@"; return; fi
  [ -n '${passwordB64}' ] || fail rollback_requires_sudo
  printf %s '${passwordB64}' | base64 -d | sudo -S -p '' "$@"
}
ctl() {
  if [ "$scope" = system ]; then systemctl "$@"; else systemctl --user "$@"; fi
}
change_ctl() {
  if [ "$scope" = system ]; then sudo_run systemctl "$@"; else systemctl --user "$@"; fi
}
unit_running() {
  ctl is-active --quiet "$unit" 2>/dev/null || [ "$(ctl is-active "$unit" 2>/dev/null || true)" = activating ]
}
unit_paths() {
  unit="frame-belabox-$name.service"
  if [ "$scope" = system ]; then dest="$system_dir/$unit"; else dest="$user_dir/$unit"; fi
  check_file "$dest"
  key="$snap/$scope-$name"
}
background_paths() {
  case "$name" in
    agent) dir="$app"; entry="$dir/belabox-agent.mjs" ;;
    photo-agent|ftp-connector) dir="$app/$name"; entry="$dir/$name.py" ;;
  esac
  pidfile="$dir/$name.pid"
  check_file "$pidfile"
  check_file "$entry"
  check_file "$dir/$name.env"
  check_file "$dir/$name.log"
}
# Only signal a fallback process if its command line still names this exact entry point.
background_running() {
  [ -f "$pidfile" ] || return 1
  pid="$(cat "$pidfile")"
  case "$pid" in ''|*[!0-9]*|0|1) return 1 ;; esac
  [ -r "/proc/$pid/cmdline" ] && [ "$(tr '\000' '\n' < "/proc/$pid/cmdline" | sed -n '2p')" = "$entry" ]
}
read_cron() {
  if ! LC_ALL=C crontab -l > "$snap/tab" 2> "$snap/tab.err"; then
    grep -q 'no crontab for' "$snap/tab.err" || fail cannot_read_crontab
    : > "$snap/tab"
  fi
  if [ "$part" = core ]; then
    pattern='[.]frame-belabox-agent/belabox-agent[.]mjs'
  else
    pattern='[.]frame-belabox-agent/(photo-agent/photo-agent[.]py|ftp-connector/ftp-connector[.]py)'
  fi
  grep -E "$pattern" "$snap/tab" > "$snap/entries" || [ "$?" = 1 ]
}
`;
}

export function snapshotScript(id: string, part: InstallPart, passwordB64: string, enableSshOnBoot = false): string {
  return common(id, part, passwordB64) + String.raw`mkdir -p "$run"
chmod 700 "$root" "$run"
if [ "$part" = core ] && [ -f "$app/photo-agent/photo-agent.env" ]; then include_photo; fi
for file in $files; do check_file "$app/$file"; done
for name in $services; do background_paths; done
for scope in system user; do
  for name in $services; do unit_paths; done
done
if [ -f "$snap/ready" ]; then
  rm -f "$snap/restored"
  echo frame-snapshot-ready
  exit 0
fi
mkdir "$snap" || fail incomplete_install_snapshot
trap 'rm -rf "$snap"' EXIT
if [ "$part" = core ]; then
  if [ -f "$app/photo-agent/photo-agent.env" ]; then
    : > "$snap/includes-photo"
  fi
  if [ -d "$app/node_modules" ]; then
    cp -a "$app/node_modules" "$snap/node_modules"
  else
    : > "$snap/no-modules"
  fi
  if [ "${enableSshOnBoot ? "1" : "0"}" = 1 ] && command -v systemctl >/dev/null 2>&1; then
    boot="$(systemctl is-enabled ssh.service 2>/dev/null || true)"
    if [ "$boot" = disabled ]; then : > "$snap/ssh-disabled"; fi
  fi
fi
mkdir "$snap/photo-agent"
for file in $files; do
  if [ -f "$app/$file" ]; then cp -p "$app/$file" "$snap/$file"; else : > "$snap/$file.absent"; fi
done
for name in $services; do
  background_paths
  if background_running; then : > "$snap/$name.background"; fi
done
for scope in system user; do
  if ctl show -p Version >/dev/null 2>&1; then : > "$snap/$scope.available"; fi
  for name in $services; do
    unit_paths
    if [ -f "$dest" ]; then
      cp "$dest" "$key.unit"
      stat -c %a "$dest" > "$key.mode"
    else
      : > "$key.absent"
    fi
    if [ -f "$snap/$scope.available" ]; then
      if unit_running; then : > "$key.active"; fi
      if ctl is-enabled --quiet "$unit" 2>/dev/null; then : > "$key.enabled"; fi
    fi
  done
done
if command -v crontab >/dev/null 2>&1; then
  read_cron
  mv "$snap/entries" "$snap/cron"
  rm -f "$snap/tab" "$snap/tab.err"
fi
: > "$snap/ready"
trap - EXIT
echo frame-snapshot-ready
`;
}

export function restoreScript(id: string, part: InstallPart, passwordB64: string): string {
  return common(id, part, passwordB64) + String.raw`[ -f "$snap/ready" ] || fail missing_install_snapshot
if [ -f "$snap/restored" ]; then echo frame-restored; exit 0; fi
if [ "$part" = core ] && [ -f "$snap/includes-photo" ]; then include_photo; fi
# Validate all inputs before stopping either the previous or replacement services.
check_dir "$snap/photo-agent"
if [ "$part" = core ]; then
  check_dir "$snap/node_modules"
  [ -d "$snap/node_modules" ] || [ -f "$snap/no-modules" ] || fail missing_module_snapshot
fi
for file in $files; do
  check_file "$app/$file"
  check_file "$snap/$file"
  [ -f "$snap/$file" ] || [ -f "$snap/$file.absent" ] || fail missing_agent_file_snapshot
done
for name in $services; do background_paths; done
for scope in system user; do
  if [ -f "$snap/$scope.available" ]; then ctl show -p Version >/dev/null 2>&1 || fail service_manager_unavailable; fi
  for name in $services; do
    unit_paths
    check_file "$key.unit"
    [ -f "$key.absent" ] || { [ -f "$key.unit" ] && [ -f "$key.mode" ]; } || fail missing_unit_snapshot
  done
done
for scope in system user; do
  [ -f "$snap/$scope.available" ] || continue
  for name in $services; do
    unit_paths
    if unit_running; then change_ctl stop "$unit"; fi
    if [ ! -f "$key.enabled" ] && ctl is-enabled --quiet "$unit" 2>/dev/null; then change_ctl disable "$unit"; fi
  done
done
for name in $services; do
  background_paths
  if background_running; then
    kill "$pid"
    count=0
    while background_running; do
      count=$((count + 1))
      [ "$count" -lt 10 ] || fail background_stop_failed
      sleep 1
    done
  fi
  rm -f "$pidfile"
done
for file in $files; do
  if [ -f "$snap/$file" ]; then
    mkdir -p "$(dirname "$app/$file")"
    cp -p "$snap/$file" "$snap/replacement"
    mv -f "$snap/replacement" "$app/$file"
  else
    rm -f "$app/$file"
  fi
done
if [ "$part" = core ]; then
  rm -rf "$app/node_modules"
  if [ -d "$snap/node_modules" ]; then cp -a "$snap/node_modules" "$app/node_modules"; fi
fi
if [ -f "$snap/cron" ]; then
  read_cron
  if ! cmp -s "$snap/entries" "$snap/cron"; then
    grep -Ev "$pattern" "$snap/tab" > "$snap/new-tab" || [ "$?" = 1 ]
    cat "$snap/cron" >> "$snap/new-tab"
    crontab "$snap/new-tab"
  fi
  rm -f "$snap/entries" "$snap/tab" "$snap/new-tab" "$snap/tab.err"
fi
for scope in system user; do
  reload=0
  for name in $services; do
    unit_paths
    if [ -f "$key.unit" ]; then
      if ! cmp -s "$key.unit" "$dest" || [ "$(stat -c %a "$dest")" != "$(cat "$key.mode")" ]; then
        reload=1
        if [ "$scope" = system ]; then
          sudo_run install -m "$(cat "$key.mode")" "$key.unit" "$dest"
        else
          mkdir -p "$user_dir"
          install -m "$(cat "$key.mode")" "$key.unit" "$dest"
        fi
      fi
    elif [ -f "$dest" ]; then
      reload=1
      if [ "$scope" = system ]; then sudo_run rm -f "$dest"; else rm -f "$dest"; fi
    fi
  done
  [ -f "$snap/$scope.available" ] || continue
  if [ "$reload" = 1 ]; then change_ctl daemon-reload; fi
  for name in $services; do
    unit_paths
    if [ -f "$key.enabled" ] && ! ctl is-enabled --quiet "$unit" 2>/dev/null; then change_ctl enable "$unit"; fi
    if [ -f "$key.active" ]; then change_ctl start "$unit"; fi
  done
done
if [ -f "$snap/ssh-disabled" ] && systemctl is-enabled --quiet ssh.service; then
  sudo_run systemctl disable ssh.service
fi
for name in $services; do
  [ -f "$snap/$name.background" ] || continue
  if [ -f "$snap/system-$name.active" ] || [ -f "$snap/user-$name.active" ]; then continue; fi
  background_paths
  if [ "$name" = agent ]; then bin="$(command -v node || command -v nodejs)"; else bin="$(command -v python3)"; fi
  (
    cd "$dir"
    set -a
    . "$dir/$name.env"
    set +a
    nohup "$bin" "$entry" </dev/null >> "$dir/$name.log" 2>&1 9>&- &
    echo "$!" > "$pidfile"
  )
  sleep 1
  background_running || fail background_restore_failed
done
: > "$snap/restored"
echo frame-restored
`;
}

export function cleanupScript(id: string): string {
  return paths(id) + String.raw`rm -rf "$run"
echo frame-snapshot-cleaned
`;
}
