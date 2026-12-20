import assert from "node:assert/strict";
import vm from "node:vm";
import { readFile } from "node:fs/promises";
const source = await readFile(new URL("../public/webmcp.js", import.meta.url), "utf8");
for (const host of ["document", "navigator", "late", "unsupported"]) {
  const events = {},
    timers = [];
  let tool,
    count = 0;
  const api = {
    registerTool(value) {
      tool = value;
      count++;
    },
  };
  const sandbox = {
    document: {
      addEventListener(name, fn) {
        events[name] = fn;
      },
    },
    navigator: {},
    window: {
      addEventListener(name, fn) {
        events[name] = fn;
      },
      setTimeout(fn) {
        timers.push(fn);
      },
    },
    console,
    fetch: async () => ({ ok: true, text: async () => "Public information" }),
  };
  if (host === "document" || host === "navigator") sandbox[host].modelContext = api;
  vm.runInNewContext(source, sandbox);
  if (host === "late") sandbox.navigator.modelContext = api;
  for (const fn of [...Object.values(events), ...timers]) {
    fn();
    await Promise.resolve();
  }
  if (host === "unsupported") {
    assert.equal(count, 0);
    continue;
  }
  assert.equal(count, 1);
  assert.equal(tool.name, "hrwala_public_information");
  assert.equal(tool.inputSchema.type, "object");
  assert.equal((await tool.execute({})).content[0].text, "Public information");
  assert.ok((await tool.execute({ private: true })).error);
}
console.log(
  "PASS WebMCP: current, navigator, late API, unsupported browsers, duplicate guard and callback.",
);
