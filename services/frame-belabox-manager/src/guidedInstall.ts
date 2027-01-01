import { randomUUID } from "node:crypto";

type Action = "stop" | "rollback" | "retry" | "skip" | "continue";
type Status = "running" | "paused" | "success" | "stopped" | "rolled_back" | "error";
type StepState = "pending" | "running" | "done" | "skipped" | "failed" | "rolled_back";
type Undo = () => Promise<void>;

export interface InstallTask {
  id: string;
  label: string;
  optional?: boolean;
  run: (registerUndo: (undo: Undo) => void, progress: (detail: string) => void) => Promise<string | void>;
}

export function agentOperation(installed: boolean, current: string | null, bundled: string | null) {
  if (!installed) return "install";
  if (!current || !bundled) return "unknown";
  if (current === bundled) return "repair";
  // Unrecognized or prerelease versions require explicit replacement approval.
  if (![current, bundled].every((v) => /^\d{1,8}\.\d{1,8}\.\d{1,8}$/.test(v))) return "unknown";
  const target = bundled.split(".").map(Number);
  for (const [index, part] of current.split(".").entries()) {
    if (Number(part) !== target[index]) return Number(part) > target[index] ? "newer" : "update";
  }
  return "repair";
}

export interface Inspection {
  installed: boolean;
  installed_version: string | null;
  installed_device_id: string | null;
  bundled_version: string | null;
  operation: ReturnType<typeof agentOperation>;
}

export const inspectScript = `set -eu
dir="$HOME/.frame-belabox-agent"
file="$dir/belabox-agent.mjs"
if [ -f "$file" ]; then
  printf 'frame-agent=installed\\n'
  sed -n 's/^const VERSION = "\\([0-9A-Za-z.+_-]*\\)";.*/frame-version=\\1/p' "$file"
else
  printf 'frame-agent=missing\\n'
fi
if [ -f "$dir/agent.env" ]; then
  sed -n 's/^BELABOX_DEVICE_ID=\\([a-z0-9_-]*\\)$/frame-device=\\1/p' "$dir/agent.env"
fi
printf 'frame-belabox-ok\\n'
`;

export function readInspection(output: string, bundled: string | null): Inspection {
  const status = /^frame-agent=(installed|missing)$/m.exec(output)?.[1];
  if (!status || !/^frame-belabox-ok$/m.test(output)) throw new Error("SSH could not verify the installed FRAME agent. Check the SSH account and try again.");
  const installed = status === "installed";
  const version = installed ? /^frame-version=([0-9A-Za-z.+_-]{1,40})$/m.exec(output)?.[1] || null : null;
  return {
    installed,
    installed_version: version,
    installed_device_id: /^frame-device=([a-z0-9_-]{2,64})$/m.exec(output)?.[1] || null,
    bundled_version: bundled,
    operation: agentOperation(installed, version, bundled),
  };
}

// The public view contains progress only. SSH credentials and rollback closures
// live on the running call stack, never in the job history or browser storage.
export class GuidedInstall {
  readonly job_id = randomUUID();
  readonly started_at = new Date().toISOString();
  updated_at = this.started_at;
  finished_at: string | null = null;
  status: Status = "running";
  inspection?: Inspection;
  step = "Preparing installation";
  error: string | null = null;
  result: unknown = null;
  checklist: { id: string; label: string; state: StepState; optional: boolean; detail?: string }[] = [];
  steps: { at: string; message: string }[] = [];
  actions: Action[] = ["stop", "rollback"];
  private resolveAction?: (action: Action) => void;
  private recovering = false;
  private interrupt?: "stop" | "rollback";

  constructor(readonly device_id: string) {}

  get stopping() { return Boolean(this.interrupt); }

  view() {
    return {
      job_id: this.job_id, device_id: this.device_id, ...this.inspection,
      status: this.status, step: this.step, steps: this.steps, checklist: this.checklist,
      started_at: this.started_at, updated_at: this.updated_at, finished_at: this.finished_at,
      error: this.error, result: this.result, actions: this.actions, recovering: this.recovering,
    };
  }

  private record(message: string) {
    this.step = message;
    this.updated_at = new Date().toISOString();
    this.steps.push({ at: this.updated_at, message });
    if (this.steps.length > 40) this.steps.shift();
  }

  act(action: Action) {
    if (!this.actions.includes(action)) return false;
    this.actions = [];
    if (action === "stop" || action === "rollback") {
      this.interrupt = action;
      this.record(action === "stop" ? "Stopping after the current step" : "Waiting for a safe point to restore the previous setup");
    }
    this.resolveAction?.(action);
    return true;
  }

  private async pause(actions: Action[]): Promise<Action> {
    this.status = "paused";
    this.actions = actions;
    const action = await new Promise<Action>((resolve) => {
      // A closed browser must not retain plaintext credentials indefinitely.
      const timer = setTimeout(() => resolve("stop"), 15 * 60 * 1000);
      timer.unref();
      this.resolveAction = (value) => { clearTimeout(timer); resolve(value); };
    });
    this.resolveAction = undefined;
    this.status = "running";
    this.actions = [];
    return action;
  }

  async run(tasks: InstallTask[], finish: () => unknown, cleanup: () => Promise<void>) {
    this.checklist = tasks.map(({ id, label, optional }) => ({ id, label, optional: !!optional, state: "pending" }));
    const restores = new Map<number, Undo>();
    const restore = async (index: number) => {
      const undo = restores.get(index);
      if (!undo) return;
      const row = this.checklist[index];
      this.recovering = true;
      // Never remove the only recovery copy if SSH is temporarily unavailable.
      for (;;) {
        this.actions = [];
        this.error = null;
        this.record("Restoring previous settings for " + row.label);
        try { await undo(); break; }
        catch (error) {
          this.error = error instanceof Error ? error.message : "Could not verify recovery.";
          this.record("Recovery interrupted. Reconnect SSH and retry recovery.");
          if (await this.pause(["retry", "stop"]) !== "retry") throw error;
        }
      }
      restores.delete(index);
      this.recovering = false;
      if (row.state === "done") {
        row.state = "rolled_back";
        row.detail = "Previous settings restored.";
      }
    };
    try {
      for (let index = 0; index < tasks.length && !this.interrupt; index++) {
        const task = tasks[index];
        const row = this.checklist[index];
        this.record(task.label);
        this.actions = ["stop", "rollback"];
        this.error = null;
        delete row.detail;
        row.state = "running";
        try {
          const detail = await task.run((undo) => restores.set(index, undo), message => {
            if (this.interrupt) return;
            row.detail = message;
            this.record(message);
          });
          row.state = this.interrupt && !detail && !restores.has(index) ? "skipped" : "done";
          row.detail = detail || undefined;
        } catch (error) {
          row.state = "failed";
          row.detail = error instanceof Error ? error.message : "This step failed.";
          // Never skip a half-applied module, even when keeping the core.
          if (restores.has(index)) {
            await restore(index);
            row.detail += " Previous settings restored.";
          }
          this.error = row.detail;
          this.record(task.label + " needs attention");
          if (this.interrupt) break;
          const options: Action[] = ["retry"];
          if (task.optional) options.push("skip");
          if (task.id === "heartbeat") options.push("continue");
          const action = await this.pause([...options, "stop", "rollback"]);
          if (action === "retry") { index--; continue; }
          if (action === "stop" || action === "rollback") { this.interrupt = action; break; }
          row.state = "skipped";
          this.error = null;
          this.record(task.label + (action === "skip" ? " skipped" : " deferred"));
        }
      }
      this.actions = [];
      if (this.interrupt === "rollback") {
        for (const index of [...restores.keys()].reverse()) await restore(index);
        for (const row of this.checklist) {
          if (row.state !== "done" || !["heartbeat", "ssh_boot"].includes(row.id)) continue;
          row.state = "rolled_back";
          row.detail = row.id === "heartbeat" ? "This check applied to the cancelled installation." : "Previous boot setting restored.";
        }
        this.error = null;
      }
      if (this.interrupt) {
        for (const row of this.checklist) if (row.state === "pending") row.state = "skipped";
      } else {
        this.result = finish();
      }
      this.record("Removing temporary recovery files");
      try { await cleanup(); }
      catch { this.error = "Could not remove the temporary recovery files. Check the SSH connection and the device backup folder."; }
      this.status = this.interrupt === "rollback" ? "rolled_back" : this.interrupt ? "stopped" : "success";
      this.record(this.status === "rolled_back" ? "Previous FRAME agent setup restored"
        : this.status === "stopped" ? "Stopped. Completed steps were kept."
        : this.checklist.some(row => row.state === "skipped") ? "Installation finished with skipped steps" : "Installation complete");
    } catch (error) {
      this.actions = [];
      this.status = "error";
      this.error = error instanceof Error ? error.message : "Unable to verify the device state.";
      this.record("Recovery needs attention. Check the device before retrying.");
    } finally {
      this.finished_at = this.updated_at;
    }
  }
}
