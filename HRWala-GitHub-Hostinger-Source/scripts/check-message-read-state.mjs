import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
const values = new Map();
const localStorage = {
  getItem: (key) => values.get(key) || null,
  setItem: (key, value) => values.set(key, value),
};
const source = ts.transpileModule(readFileSync("src/job-portal/message-read-state.ts", "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
function load() {
  const exports = {};
  vm.runInNewContext(source, { exports, localStorage });
  return exports;
}
const message = {
  id: "message-1",
  applicationId: "application-1",
  senderId: "candidate-1",
  createdAt: "2026-12-19T10:00:00+00:00",
};
let api = load();
assert.equal(api.isUnreadMessage(message, "employer-1", {}), true);
api.rememberReadMessages("employer-1", [message]);
api = load();
assert.equal(api.isUnreadMessage(message, "employer-1", {}), false, "Read state survives reload");
assert.equal(api.isUnreadMessage(message, "employer-2", {}), true, "Other account remains unread");
assert.equal(
  api.isUnreadMessage({ ...message, id: "message-2" }, "employer-1", {}),
  true,
  "New message remains unread",
);
assert.equal(
  api.isUnreadMessage({ ...message, id: "message-3" }, "employer-1", {
    "application-1": "2026-12-19T10:00:00.000Z",
  }),
  false,
  "Equivalent timestamp formats are equal",
);
assert.equal(
  api.isUnreadMessage({ ...message, senderId: "employer-1" }, "employer-1", {}),
  false,
  "Own message is never unread",
);
console.log(
  "Message read state passed: reload persistence, account isolation, new messages and timestamps.",
);
