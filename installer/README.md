# FRAME Installer

The root `stack.cmd` and `stack.sh` entrypoints manage the FRAME appliance deployment. Both launch
the same dependency-free installer runtime through a pinned Node Docker image, then use the host's
Docker Compose v2 installation for container lifecycle commands.

## Current scope

The installer currently deploys the implemented FRAME services:

- `frame-edge`
- `frame-auth`
- `frame-public-gateway` (Hybrid only)
- `frame-tunnel` (Hybrid only)
- `frame-portal`
- `frame-audio`
- `frame-belabox-manager`
- `frame-ingest-video`
- `frame-streams`
- `frame-overlays`
- `frame-pipeline-photos` (automatic internal dependency)
- `frame-photo-upload`
- `frame-photo-ftp`
- `frame-gallery`
- `frame-today`

Fresh installs enable the shared Edge and Portal only. Every optional capability is opt-in. Run
`stack.cmd` or `./stack.sh` without arguments in an interactive terminal to open the numbered FRAME
command center, or continue using direct commands for automation.

LAN HTTP routing is supported through FRAME Edge. HYBRID mode is staged through a remotely managed
Cloudflare Tunnel and a separate internal FRAME Public Gateway. The public gateway forwards only
the generated capability-aware allowlist; LAN-only admin, capture, ingest, and management routes
remain unavailable through the tunnel.

Direct LAN access intentionally remains HTTP for operator-controlled networks. FRAME does not manage
LAN certificates or client trust; public HYBRID routes receive browser-facing HTTPS from Cloudflare.
On the FRAME host, open `http://localhost/dashboard`, or
`http://localhost:<configured-port>/dashboard` when the Edge port is not 80. Other LAN devices use
the host's LAN IP address or a DNS name configured and maintained by the user, with the same port
and route. FRAME does not publish a LAN hostname or run a discovery watchdog.

FRAME Edge also denies known LAN-only management routes when requests arrive through the configured
public hostname or Cloudflare headers. This defense-in-depth protects the stack if a remotely
managed Cloudflare Published application is accidentally pointed at FRAME Edge instead of
`http://frame-public-gateway:8080`.

The public gateway forwards the exact root path to Portal so the Portal can redirect `/` to
`/dashboard`. Stream Management links to Overlay Wizard with the relative `/overlays/setup` route,
keeping management navigation on whichever trusted LAN Edge origin opened SLSUI.

Current limitations:

- Electron FRAME Setup validates the resolved active Compose bindings on the host, including
  TCP/UDP, IPv4/IPv6, FTP ranges, and exact ownership of existing FRAME containers. Its launchers
  repeat this check before pulling images and immediately before `up`. Direct CLI use retains
  Docker's conflict detection unless `FRAME_PREFLIGHT_NODE` and `FRAME_PREFLIGHT_SCRIPT` point to
  an available Node runtime and `installer/frame-preflight.mjs`; the CLI does not require host Node.
- Photo `.ready` manifests use the configured FRAME data folder by default; override
  `FRAME_HOST_DATA_ROOT` only when host tools need a different path.

The shared runtime can also run under Electron's bundled Node with an absolute `FRAME_WORKSPACE`.
Without that override it keeps the Docker wrappers' `/workspace` behavior. GUI readiness prepares
configuration in a temporary folder and permits read-only Docker inspection/Compose resolution;
no application image is pulled or container created until readiness passes. Socket checks are
observations, so startup still handles binding races and restores the previous deployment on failure.

## Retiring legacy LAN discovery

Before replacing an older FRAME version that published a LAN hostname, run its
`stack.cmd discovery-stop` on Windows or `./stack.sh discovery-stop` on macOS/Linux. These are
legacy commands: run them from the old version before updating; the new wrappers do not provide
them. After upgrading, restart the computer to clear any leftover publisher processes.

On Windows, confirm that the old per-user Startup item named `Syronius FRAME Discovery.cmd` is
gone. If FRAME has already been upgraded, remove only that exact FRAME item from the current
user's Startup folder, then restart the computer. Keep shared Bonjour/Avahi tools installed; other
applications may use them. Current FRAME access uses the explicit addresses described above.

## Interactive command center

The no-argument command center guides both first-time and existing installations:

1. Existing installs show known setup issues first, with a choice to resolve only those issues or
   review everything.
2. Standard configuration covers deployment mode, hostname, Edge port, data path, timezone,
   capabilities, and relevant service basics.
3. Advanced configuration can edit any installer-whitelisted non-secret setting.
4. Secrets use hidden-input flows and never appear in command arguments or summaries.
5. Guided setup runs validation and verification, then explicitly offers to reconcile the complete
   Docker Compose stack.

The command center uses numbered prompts for broad terminal compatibility. Direct commands remain
stable and do not enter the menu.

## Commands

```powershell
.\stack.cmd
.\stack.cmd install
.\stack.cmd install --enable frame-audio-relay
.\stack.cmd install --mode HYBRID --public-hostname frame.example.com --enable frame-belabox-manager
.\stack.cmd install --enable frame-video-relay --enable frame-overlays
.\stack.cmd install --enable frame-photo-webupload --enable frame-photo-ftp
.\stack.cmd install --enable frame-photo-webupload --enable frame-photo-gallery
.\stack.cmd install --enable frame-photo-webupload --enable frame-photo-gallery --enable frame-photo-todaytools
.\stack.cmd install --data-root "D:\FRAME\data"
.\stack.cmd hybrid-stage
.\stack.cmd tunnel-token
.\stack.cmd portal-auth
.\stack.cmd validate
.\stack.cmd verify
.\stack.cmd update
.\stack.cmd update --image-manifest frame-images.json
.\stack.cmd start
.\stack.cmd recover
.\stack.cmd status
.\stack.cmd logs frame-portal
.\stack.cmd stop
.\stack.cmd reset
```

Belabox Manager adds a LAN-only `/belabox` operator page, an authenticated `/belabox/control`
WebSocket path for outbound Belabox agents, `/belabox-chunks` for tokenized chunk uploads, and the
FRAME-authenticated `/belabox/remote` and `/belabox/mixer` tools. The mixer proxy maps only to
`127.0.0.1:9080` on the selected Belabox; it never publishes that port or accepts a browser-supplied
target. The manager provisions a unique control secret to each device during SSH installation;
there is no shared broker credential. SSH settings are otherwise only for install, diagnostics,
update, or removal flows.

Belabox Manager cannot be enabled in LAN mode. Agent install and repair require a configured public
`wss://.../belabox/control` endpoint so the installer cannot report success for an agent that has no
remote path back to FRAME. The installer derives that endpoint from `EDGE_PUBLIC_BASE_URL`; it is
not an advanced override, so changing the public hostname cannot leave agents pointed at a stale
endpoint.

Use `./stack.sh` with the same arguments on Linux/macOS.

## Release images and source updates

To install a published image release, download its `frame-images.json` into the installation folder
and run `stack.cmd update --image-manifest frame-images.json` (or the same arguments with
`./stack.sh`). This downloads the matching source commit and starts digest-pinned prebuilt images.
Later starts retain that release and pull before replacing containers. See
[Release images and recovery](../docs/releases.md) for the publishing workflow and operational details.

Run `stack.cmd update` or `./stack.sh update` to download the current official GitHub `main` source
and reconcile the stack. The interactive command center exposes the same operation as **Download
and update FRAME** (option 12). **Start or update stack** (option 7) reconciles
the source or release already selected; release startup needs registry access
to check/pull its pinned images.

The updater:

1. Uses the release manifest's commit, or resolves `main` for source updates, and downloads that exact archive.
2. Validates the archive structure, size, required files, JSON, and JavaScript syntax in temporary
   staging before changing the installation.
3. Overlays FRAME-managed source while protecting `.env`, generated `docker-compose.yml`, and the
   configured `FRAME_DATA_ROOT`.
4. Runs the newly installed command wrapper through the existing install, validation, build, and
   health-check reconciliation path.

Bare `stack update` is an explicit alpha/development refresh for source installations. Release
installations require the next `--image-manifest`, or `--source` to deliberately switch back to
`main` builds. There is no automatic version selection, stable/beta channel, or background updater.

Startup now retains the previous generated configuration and exact local runtime image IDs. A
failed deployment restores that snapshot; `stack recover` also exposes it for manual recovery.
This restores the runtime configuration and containers, not source files or application data.

Existing installations require one last manual download-and-overlay update to acquire this command.
After that, future alpha source refreshes can run through `stack update`.

The updater does not normally require an administrator or root prompt. It requires write access to
the installation directory and the same ordinary Docker access needed by `stack start`. Avoid
installing FRAME in `Program Files`, `/usr`, or another system-owned directory; if the user or host
Docker setup itself requires elevation, that host policy still applies.

Advanced automation can repeat `--set KEY=VALUE` for installer-whitelisted non-secret settings:

```powershell
.\stack.cmd install --set TIMEZONE=America/Chicago --set PHOTO_MAX_INPUT_MB=100
.\stack.cmd install --set PHOTO_UPLOAD_MAX_FILES=100 --set PHOTO_UPLOAD_MAX_SESSIONS=2
```

Container log retention and the advanced control-service memory/PID settings are documented in
[Runtime budgets](../docs/runtime-budgets.md). The [storage benchmark](../docs/storage-benchmark.md)
compares the current data bind mount with an isolated Docker volume using synthetic files.

`FRAME_DATA_ROOT` is the host directory Docker mounts into FRAME containers as `/data`. It can be a
repository-relative path such as `./data` or an absolute path such as `D:\FRAME\data`. The
interactive setup asks for this once as the FRAME data folder, creates all generated folders there,
and uses the same path for host-side `.ready` manifests.

Host-side StreamerBot should watch `<FRAME_DATA_ROOT>\galleries` with subfolders included and
process only files whose names end exactly in `.ready`. Only newly published manifests receive a
changed host path; existing `.ready` files are never rewritten or replayed. Use `--host-data-root`
only when a host tool sees the same folder through a different path than Docker does.

`verify` runs deterministic capability/route contract tests and JavaScript syntax checks, then
validates the generated Docker Compose configuration when it exists.

Re-running `install` preserves existing FRAME credentials and generated secrets. `--import-env` accepts supported FRAME settings from a repository-relative file; installer-owned mode, capability, port, and Portal security settings cannot be imported.

Audio Bridge has moved to **Syronius_FRAME_Audio_Bridge**. Read the [extraction and bootstrap guide](../docs/audio-bridge-extraction.md) before upgrading an installation that used it. Older release installers require 13 images and must bootstrap updated source helpers before accepting the new 12-image manifest.

## Shared portal login

Protected FRAME routes use `/auth/login` through FRAME Edge. A successful Portal login creates one
signed, `HttpOnly` session cookie for the current hostname and returns the browser to its original
URL. The session lasts seven days by default and unlocks all protected panels on that hostname.
Change `FRAME_AUTH_SESSION_DAYS` in `.env` to a value from 1 to 30, then restart the stack.
Guided setup prompts for these credentials before the stack can start.

Public OBS viewers, gallery pages, overlay views, and listener links
do not require this shared login. Direct service ports retain their existing service-level
authentication behavior.

## Photo FTP credentials and persisted galleries

When `frame-photo-ftp` is enabled, `stack install` writes `PHOTO_FTP_USERNAME` and a generated
`PHOTO_FTP_PASSWORD` into the repository root `.env`. Re-running the installer preserves both
values. `PHOTO_FTP_MIN_PASSWORD_LENGTH` defaults to `5`; the interactive credential prompt uses
that configured minimum. The correct variable name is `PHOTO_FTP_USERNAME`; `PHOTO_FTP_USERNAEM` is
not recognized.

FTP daemon messages are bridged into `docker logs frame-photo-ftp`. When troubleshooting a camera
that connects but times out, temporarily set `PHOTO_FTP_VERBOSE_LOG=true`, restart the FTP service,
then return it to `false` after collecting logs.

The FTP credentials only authorize camera uploads. Published photos and Today/Gallery state live
under `FRAME_DATA_ROOT` and are not stored in the container image. Relaunch the photo services
through the generated Compose stack so these persistent mounts remain attached:

```powershell
.\stack.cmd start
```

Starting `frame-today` or `frame-gallery` directly from an image without the generated mounts
creates an empty view. `frame-today` requires the persisted `galleries` and `state` directories,
while `frame-gallery` requires `galleries`, its thumbnail cache, and `gallery-branding` for custom
style/logo settings.

## Staging Hybrid mode

Run `stack.cmd hybrid-stage` or `./stack.sh hybrid-stage`. The installer asks for the public
hostname, generates the Hybrid route allowlist, and enables the Hybrid Compose profile without
starting it.

Before `stack start` will proceed:

1. Create a remotely managed `cloudflared` tunnel in Cloudflare.
2. In its Published applications tab, add the staged hostname with service type **HTTP** and URL
   `frame-public-gateway:8080`.
3. Run `stack.cmd tunnel-token` or `./stack.sh tunnel-token` and paste the token from Cloudflare's
   connector install command. Store only the `eyJ...` token, not the entire command.
4. Run `stack validate --for-start`, then `stack start`.

Credential prompts hide typed input. The tunnel token is mounted into `frame-tunnel` as a read-only file and is not stored in container
environment variables. Cloudflare Tunnel supports WebSockets for live pages.

If the tunnel logs show `Failed to read token file` with `permission denied`, run
`stack.cmd start` or `./stack.sh start` using the updated installer. Hybrid startup repairs
the existing token file for the connector group (65532) where supported and tests the mount
as the connector user before replacing containers. This check does not contact Cloudflare.
If it fails, check Docker Desktop file sharing for the FRAME data folder and access to
`state/cloudflare-tunnel-token`. Keep the token private. A file access error alone does
not mean the token needs to be rotated.

The generated `public-routes.yml` remains the final local allowlist even if the Cloudflare
Published application route is broad.
When Belabox Manager is enabled, that allowlist includes `/belabox/remote`, `/belabox/mixer`,
`/belabox/control`, and `/belabox-chunks`, but continues to exclude `/belabox`, `/belabox/api`, and
`/belabox/assets`. Browser tools use FRAME login; the device-only control route uses its own
nonce/HMAC authentication.
External requests that miss the allowlist or receive a gateway/service error use shared FRAME error
pages instead of Traefik's bare default responses.

## Migrating standalone services

Before the unified stack's first start, stop standalone FRAME Compose deployments so their fixed
container names and host ports do not conflict.

Audio Bridge is deployed independently. FRAME no longer imports, starts, or routes it. Preserve the old data and settings and follow the [extraction guide](../docs/audio-bridge-extraction.md) before applying a FRAME update.

## Generated files

- `/.env` - stack settings and secrets
- `/docker-compose.yml` - complete deployment for implemented services
- `<FRAME_DATA_ROOT>/state/stack-config.json` - canonical capability and route configuration
- `<FRAME_DATA_ROOT>/state/effective-public-prefixes.json` - effective public exposure; empty in LAN mode
- `<FRAME_DATA_ROOT>/state/cloudflared-ingress.yml` - reference Cloudflare ingress for the staged hostname
- `<FRAME_DATA_ROOT>/state/public-routes.yml` - effective public-route allowlist consumed by FRAME Public Gateway
- `<FRAME_DATA_ROOT>/state/cloudflare-tunnel-token` - user-supplied remotely managed tunnel token

Generated files and the repository-local `/data` default are ignored by Git. Configuration files are
written atomically.

## Safety behavior

- `stack start` refuses to launch until Portal credentials are configured.
- Existing Audio Bridge deployments must complete the separate extraction process before FRAME updates replace their configuration.
- `stack start` waits for enabled services to report healthy and fails after a bounded timeout.
- Hybrid startup is refused until its hostname and tunnel token are configured.
- Belabox Manager installation is refused outside Hybrid mode or without a public
  `wss://.../belabox/control` endpoint.
- Hybrid public traffic passes through an internal-only allowlist gateway before FRAME Edge.
- Optional services are disabled on fresh installs until explicitly enabled.
- Traefik discovers only services explicitly labeled for FRAME Edge.
- Disabling a capability never removes its data.
- `stack reset` requires explicit confirmation. It removes repository-local FRAME data, but leaves
  external absolute data roots intact.
- Status output never prints secrets.
- The receiver management API key is generated once and shared with management services without
  being exposed in either browser UI.
