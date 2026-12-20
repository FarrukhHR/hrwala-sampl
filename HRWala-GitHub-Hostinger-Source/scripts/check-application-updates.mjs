import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
const timers = new Map();
let next = 0,
  channels = 0,
  removed = 0,
  onChange,
  onStatus;
globalThis.window = new EventTarget();
globalThis.document = new EventTarget();
document.hidden = false;
window.setInterval = (fn, ms) => {
  assert.equal(ms, 30000);
  timers.set(++next, fn);
  return next;
};
window.clearInterval = (id) => timers.delete(id);
const channel = {
  on(event, filter, callback) {
    assert.equal(event, "postgres_changes");
    assert.equal(filter.table, "hrwala_job_applications");
    assert.equal(filter.event, "*");
    onChange = callback;
    return this;
  },
  subscribe(callback) {
    onStatus = callback;
    return this;
  },
};
globalThis.mockSupabase = {
  channel() {
    channels++;
    return channel;
  },
  removeChannel(ch) {
    assert.equal(ch, channel);
    removed++;
  },
};
const sharedJs = ts.transpileModule(readFileSync("src/job-portal/shared-read.ts", "utf8"), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const sharedUrl = "data:text/javascript;base64," + Buffer.from(sharedJs).toString("base64");
const input = readFileSync("src/job-portal/application-updates.ts", "utf8")
  .replace("import { supabase } from '../supabase';", "const supabase=globalThis.mockSupabase;")
  .replace('"./shared-read"', JSON.stringify(sharedUrl));
const source = ts.transpileModule(input, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { subscribeApplicationUpdates } = await import(
  `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`
);
let first = 0,
  second = 0;
const stopFirst = subscribeApplicationUpdates(() => first++),
  stopSecond = subscribeApplicationUpdates(() => second++);
assert.equal(channels, 1);
assert.equal(timers.size, 1);
onChange({ new: { id: "application-1", status: "Viewed" } });
assert.equal(first, 1);
assert.equal(second, 1);
onStatus("SUBSCRIBED");
assert.equal(first, 1);
assert.equal(second, 1);
onStatus("SUBSCRIBED");
assert.equal(first, 2);
assert.equal(second, 2);
document.hidden = true;
[...timers.values()][0]();
assert.equal(first, 2);
document.hidden = false;
document.dispatchEvent(new Event("visibilitychange"));
assert.equal(first, 3);
window.dispatchEvent(new Event("online"));
assert.equal(first, 4);
stopFirst();
assert.equal(removed, 0);
onChange();
assert.equal(first, 4);
assert.equal(second, 5);
stopSecond();
assert.equal(removed, 1);
assert.equal(timers.size, 0);
window.dispatchEvent(new Event("online"));
onChange();
assert.equal(first, 4);
assert.equal(second, 5);
console.log(
  "Application updates passed: realtime fanout, shared channel, reconnect refresh, visible fallback and full cleanup.",
);
