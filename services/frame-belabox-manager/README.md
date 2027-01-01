# FRAME Belabox Manager

FRAME Belabox Manager installs and operates a lightweight FRAME agent on a Belabox. It provides
remote access to belaUI and the optional IRL+ Mixer, stream relay selection, photo transfer controls,
network diagnostics, and device maintenance without replacing the Belabox software.

## Who This Is For

Belabox Manager is for streamers and operators who want to manage a self-hosted Belabox through
FRAME.

Use it if you want to:

- Reach belaUI when the Belabox is away from your local network.
- Reach the IRL+ Mixer remotely when it is installed on the Belabox.
- See FRAME stream profiles in the remote belaUI relay list.
- Install, repair, update, or remove the FRAME Belabox agent.
- Send camera photos through direct FTP or stream-safe chunked HTTPS.
- Inspect Belabox interfaces, routes, upload throughput, latency, and relay reachability.
- Keep the original Belabox UI and BELABOX Cloud connection intact.

## What You Use It For

Use Belabox Manager when a Belabox should connect back to FRAME over its own outbound connection.
The Belabox does not need a stable LAN address or an inbound management port after installation.

Common uses:

- Open the stock belaUI experience through a FRAME-authenticated remote URL.
- Open the IRL+ Mixer through the same authenticated outbound-agent connection.
- Select a FRAME SRTLA destination and Stream Management publisher account from belaUI.
- Watch native-style relay availability and RTT feedback.
- Receive camera FTP uploads on the Belabox and forward prepared photos to FRAME.
- Throttle photo transfers so they are less likely to compete with a live stream.
- Test each network interface against an external endpoint or the FRAME host.
- Repair the agent after a FRAME update without removing the saved device.

The agent does not replace belaUI or patch its installed files. FRAME adds its relay choices only to
the authenticated FRAME Remote session, then translates a selected FRAME entry into belaUI's
existing manual SRTLA settings.

## How To Install

Belabox Manager is part of the normal FRAME stack.

Recommended setup:

1. Open the FRAME folder.
2. Run `stack.cmd` on Windows or `stack.sh` on Linux.
3. Choose **Guided setup**.
4. Select **HYBRID** mode and enter the public FRAME and SRTLA hostnames.
5. Enable **Video Relay and Stream Management**.
6. Enable **Belabox Manager**.
7. Start the stack.
8. Open Belabox Manager:

```text
http://localhost/belabox
```

Belabox agent install and repair are Hybrid-only. FRAME Setup selects Hybrid automatically when
Belabox Manager is selected, and both installers refuse a LAN configuration or a non-public
`wss://.../belabox/control` endpoint. The endpoint is always derived from FRAME's public base URL,
so changing the public hostname updates subsequent agent installs instead of preserving a stale
override. The local manager page remains available only on the FRAME LAN.

### Connect a Belabox

The first device opens the setup guide automatically. For another device, choose **Add Device**.
The default installation includes just the core agent for remote access and device health.
It needs no camera, FTP server, or photo service.

1. Find the Belabox LAN address. In belaUI, open **Advanced / developer** and choose **Start SSH
   server** if needed. Note the SSH username and use **Show** to see the password.
2. Enter a unique device name, local address, and SSH login. **Connection options** lets you
   change the SSH port, keep SSH enabled at boot, or save an encrypted login when available.
   **Next** checks access and identifies the installed agent without saving credentials or
   installing anything.
3. Compare **Installed** with **Available in FRAME**. Choose **Photo Transfer** or **network
   diagnostics** only if needed. Diagnostics installs and checks `iperf3`. Photo Transfer adds a
   page for the camera login and delivery method. [Chunked Relay](#photo-transfer) is the default.
4. Review the device, versions, and selected changes. Choose **Finish and install** to start.
   The checklist shows the core installation, connection check, and each selected feature.

The initial installation requires working local SSH access. After installation, normal remote
operation uses one authenticated outbound secure WebSocket and does not depend on the saved LAN
route. That connection carries presence, telemetry, commands, remote HTTP traffic, media streams,
and approved proxied WebSockets.

### Update or repair an agent

Open the device's **System** tab to compare the last reported agent version with the version
bundled in FRAME. Choose **Manage agent** and use the saved SSH login or enter a new password.
**Next** checks the device over SSH. Review the proposed update or same-version repair, then
choose **Finish and update** or **Finish and repair**. Leave existing optional features unchecked
to keep their current setup. Replacing a newer or unrecognized version requires explicit approval.
If the device ID differs, open the matching device in FRAME before continuing.

### Follow progress and resolve a pause

Keep SSH available while setup runs. If a step fails, the checklist explains the issue and
offers the actions available for that step.

- **Retry step** repeats the failed check or installation after you fix the issue.
- **Skip this step** leaves out a failed optional feature and continues with the rest.
- **Continue without heartbeat** defers the connection check. Verify that the device appears
  online in FRAME before relying on remote access.
- **Stop and keep changes** leaves completed work in place.
- **Cancel and roll back** restores the previous FRAME agent files, services, and pairing
  settings. It preserves queued photos. Installed system packages and any user lingering enabled
  by `loginctl` remain in place.

Stop and rollback requests wait for the active step to finish. After 15 minutes without a
decision, a paused setup stops and keeps completed changes. Reloading the manager reconnects
to an active checklist. Job state lives in memory, so avoid restarting the manager during
setup. If SSH drops during recovery, reconnect and choose **Retry recovery**. Stopping recovery
leaves the backup on the device under `~/.frame-belabox-snapshots/<recovery ID>`. Keep the
recovery ID and check the device before starting another installation.

## How To Operate

Open the local management page:

```text
http://localhost/belabox
```

### Remote belaUI

Use the device's **Remote access** action or open:

```text
https://your-frame-host/belabox/remote?key=your-device-id
```

The route is protected by the normal FRAME login. It shows an encoder-offline page while the agent
or belaUI is unreachable and reconnects when the device returns.

FRAME stream profiles with publisher keys appear as relay accounts in this remote belaUI session.
The relay entry displays a green, yellow, or red status marker and the lowest successful interface
RTT. The current probe is lightweight TCP reachability to the FRAME HTTPS control endpoint; it is
not yet a measurement of the UDP SRTLA path or a full BCRPT MTU probe.

Direct LAN access to belaUI remains unchanged and continues to show the relay list supplied by
BELABOX Cloud.

### Video Mixer

When IRL+ Mixer is installed on the Belabox, FRAME adds a **Video Mixer** tab for that device. The
tab and its access actions remain available while the service is stopped or the device is offline.
Open:

```text
https://your-frame-host/belabox/mixer?key=your-device-id
```

FRAME maps this authenticated route to the fixed agent target `http://127.0.0.1:9080`. The browser
cannot supply a host or port, and port `9080` is not opened publicly. The page reports **Mixer
unavailable** while the local service is stopped. Its encoder WebSocket bridge uses the already
configured loopback belaUI target and ignores the browser's `port` query.

The remote Mixer is an authenticated, trusted FRAME extension: its interface runs under the FRAME
origin so its existing relative APIs and login flow continue to work. Only install Mixer builds you
trust as FRAME application code. Binary and media bodies stream with bounded buffering and
backpressure, so FRAME does not impose a total file-size ceiling. HTML, CSS, JavaScript, and JSON
responses that require path rewriting are buffered to ensure replacements cannot break across
chunks and are limited to 4 MiB; that safety limit does not apply to uploads, binary responses, or
media streams. Inactive HTTP and proxy streams still close after 30 seconds; activity resets that
timer, while upgraded WebSockets remain long-lived.

### Photo Transfer

**Photo Transfer** installs a local FTP receiver on the Belabox for the camera. Set the camera
username and password or leave the password blank to generate one on first install. To retrieve
it later, open **Photo Transfer → Photo Agent setup → Show Camera FTP Password**.

Choose one method to send photos onward from the Belabox.

| Mode | Use |
| --- | --- |
| FRAME Chunked Relay (default) | Send prepared photos over Hybrid HTTPS to FRAME Photo Upload. Enable Browser Photo Upload in FRAME Setup. No remote FTP server or FTP login is required. |
| Direct FTP | Forward prepared photos to a reachable FTP host and port using the credentials configured for FRAME Photo FTP. Setup tests that connection. |

To add photos later or switch a relay-only setup to Direct FTP, use **Photo Transfer → Photo
Agent setup**. Configure the server there before switching modes in advanced transfer settings.
Setup uses the saved SSH login for this device. If there is no saved login, enter the local SSH
credentials in the setup form. Use **System → SSH Maintenance** to change a saved login.

On an online device with Chunked Relay, choose **Protect Stream**, **Balanced**, or **Fast**,
or expand **Advanced transfer settings** to adjust the upload cap, chunk size and connections.
Choose **Apply changes** to send the settings to the named device or **Discard changes** to
restore its reported settings. Direct FTP does not use the relay presets or upload cap.

The agent queues JPEG, PNG, HEIC, and HEIF photos. Photo preparation can resize the long edge,
adjust JPEG quality, and limit output size while preserving EXIF and ICC metadata when supported;
FRAME's photo pipeline performs the final JPG normalization. Chunked HTTPS supports an upload cap
and binds workers to healthy egress interfaces.

FRAME verifies and assembles received chunks using bounded file streams, then streams the photo to
Photo Upload with its expected size and SHA-256. `BELABOX_CHUNK_STAGE_TIMEOUT_MS` bounds this stage,
including the acknowledgment body (default 120 seconds). A timeout keeps the original chunks for
retry; a confirmed receipt releases the payload and makes repeated completion requests safe.
The agent can time out sooner on an individual connection and retry the same transfer ID.

### Recover a stuck Chunked Relay photo

After updating FRAME, go to **Photo Transfer → Photo Agent setup → Repair Photo Agent** on
the affected BELABOX. This installs the updated uploader and restarts it with the existing queue.
The agent retries pending photos using their original transfer and journey IDs. FRAME checks the
photo identity and replaces damaged parts only when their replacement bytes pass verification.
Changing the chunk size during a transfer no longer requires clearing the queue.

If a photo still conflicts (HTTP 409) or FRAME does not confirm receipt, the updated agent
keeps it on the BELABOX, gives later photos a turn and retries it after a delay. An unreadable
completion record or a different photo under the same transfer ID needs investigation on FRAME.
Repair preserves those records to avoid staging a duplicate. **Reset Photo Queue** is a separate
archive action that takes pending photos out of the upload queue.

### Network Diagnostics

Diagnostics can test each route-checked IPv4 interface against:

- An external Internet speed-test endpoint.
- The authenticated FRAME endpoint.

Each result includes latency, download speed, upload speed, route information, and failure details.
Expand **Advanced test settings** to change the data size or number of parallel streams.
Speed tests are intentionally uncapped and may compete with a live stream, so run them while idle
when possible.

### Maintenance

- Select a device at the top of the manager. Each tab has its own expandable settings, and
  open sections and pending edits stay with that device while you switch tabs or devices.
- **System** groups the device name and SSH login, telemetry and logs, and recovery and removal.
- **Manage agent** opens the [guided update and repair](#update-or-repair-an-agent) workflow.
- **Uninstall Agent** removes FRAME-owned Belabox services and archives the local agent folder.
- **Remove Device From FRAME** removes the FRAME-side control secret and dashboard state.

The guided installation checklist runs in the page. Separate maintenance tasks such as uninstall
and standalone Photo Agent setup use their own progress dialog.

## Relies Upon

Belabox Manager relies on:

- FRAME Portal and FRAME Auth
- FRAME Edge
- FRAME Tunnel or another Hybrid public route
- A public `wss://.../belabox/control` endpoint; LAN-only agent pairing is not supported
- A Belabox with SSH access during installation and maintenance
- Outbound HTTPS/WSS access from the Belabox after installation

Optional connections:

| Feature | Relies Upon |
| --- | --- |
| FRAME relay accounts in remote belaUI | FRAME Stream Management and Video Ingest |
| Public remote belaUI | FRAME Tunnel and the configured public hostname |
| Remote Video Mixer | IRL+ Mixer listening on `127.0.0.1:9080` on the Belabox |
| Chunked photo transfer | FRAME Photo Upload and Photo Pipeline |
| Direct FTP forwarding | FRAME Photo FTP or another reachable FTP server |
| Photo upload overlays | FRAME Overlays |

## Notes For Operators

The Hybrid allowlist exposes the FRAME-login-protected `/belabox/remote` and `/belabox/mixer`
tools, plus the device-authenticated `/belabox/control` and tokenized `/belabox-chunks` transport
routes. The `/belabox` management page, `/belabox/api`, and `/belabox/assets` remain private.

Each device receives separate control and upload credentials. FRAME authenticates the control
connection with a fresh nonce/HMAC challenge, signs remote commands with Ed25519, and the agent
validates the device ID, signature, expiry, nonce, command allowlist, and arguments before acting.
A disconnect marks the device offline immediately; commands are not queued, and the agent sends a
full state snapshot after reconnecting.

The main agent runs as the Belabox SSH user. Root access is limited to explicit installation and
maintenance operations that require sudo. Normal heartbeats, diagnostics, remote UI proxying, relay
probes, and photo controls do not run the agent as root.

Relay RTT probes run every five seconds and publish a compact health message. Their interval, TCP
host, port, and timeout can be adjusted with `BELABOX_RELAY_PROBE_INTERVAL_MS`,
`BELABOX_RELAY_PROBE_HOST`, `BELABOX_RELAY_PROBE_PORT`, and
`BELABOX_RELAY_PROBE_TIMEOUT_MS` in advanced deployments.

Command audit history rotates `command-audit.jsonl` at 4 MiB and retains three numbered archives
(`.1` is newest), normally limiting disk use to 16 MiB. Existing oversized files are preserved when
first rotated and expire through the same retention policy. Logs use owner-only permissions. The
manager restores the latest 200 valid records across retained files and shows the latest 100 in its
command API. Startup reads bounded 64 KiB blocks, scanning at most 4 MiB per file; malformed,
interrupted, or oversized lines are skipped within that window. A 512 KiB record guard allows room
above the 256 KiB device-control message limit without retaining arbitrarily long corrupt lines.
