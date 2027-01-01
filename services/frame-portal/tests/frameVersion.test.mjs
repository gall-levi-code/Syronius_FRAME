import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

test("the shared theme response labels operator pages once and leaves audience pages alone", async () => {
  const source = await readFile(new URL("../public/frame-theme.js", import.meta.url), "utf8");
  const portal = await readFile(new URL("../public/index.html", import.meta.url), "utf8");
  assert.match(portal, /<footer class="portal-footer">\s*<span class="frame-version">/);
  const version = "v1.2.3-release+abcdef012345";
  for (const frameTool of ["portal", "streams", "belabox", undefined]) {
    const labels = frameTool === "portal" ? [{ textContent: "FRAME Portal" }] : [];
    let ready;
    const document = {
      readyState: "loading",
      documentElement: { dataset: {}, style: { setProperty() {} } },
      addEventListener(event, callback) { if (event === "DOMContentLoaded") ready = callback; },
      querySelector(selector) { return selector === ".frame-version" ? labels[0] : null; },
      createElement(tag) { assert.equal(tag, "footer"); return {}; },
    };
    const window = { setInterval() { return 1; }, dispatchEvent() {} };
    vm.runInNewContext(source, {
      window, document, CustomEvent: class {},
      fetch: async () => ({ ok: true, status: 200, json: () => ({ theme: {}, frame_version: version }) }),
    });
    await new Promise((resolve) => setImmediate(resolve));
    document.body = { dataset: { frameTool }, classList: { toggle() {} }, append(el) { labels.push(el); } };
    document.readyState = "interactive";
    ready();
    await window.FrameTheme.load();
    assert.deepEqual(labels.map((item) => item.textContent), frameTool ? [`FRAME ${version}`] : []);
  }
});
