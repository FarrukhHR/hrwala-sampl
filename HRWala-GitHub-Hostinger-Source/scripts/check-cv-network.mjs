import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
const api = {};
vm.runInNewContext(
  ts.transpileModule(readFileSync("src/job-portal/cv-network.ts", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText,
  {
    exports: api,
    DOMException,
    Error,
    Promise,
    navigator: { onLine: true },
    setTimeout: (fn) => {
      queueMicrotask(fn);
      return 1;
    },
    clearTimeout: () => {},
  },
);
let attempts = 0;
const progress = [];
assert.equal(
  await api.retryCvNetwork(
    async () => {
      if (++attempts < 3) throw Error("Failed to fetch");
      return "CV text";
    },
    (m) => progress.push(m),
  ),
  "CV text",
);
assert.equal(attempts, 3);
assert.equal(progress.length, 2);
attempts = 0;
await assert.rejects(
  api.retryCvNetwork(async () => {
    attempts++;
    throw Error("This CV has no readable text");
  }),
);
assert.equal(attempts, 1);
attempts = 0;
await assert.rejects(
  api.retryCvNetwork(async () => {
    attempts++;
    throw Object.assign(Error("Failed to fetch"), { name: "CvReaderUpdateError" });
  }),
);
assert.equal(attempts, 1);
attempts = 0;
await assert.rejects(
  api.retryCvNetwork(async () => {
    attempts++;
    throw Error("Network request failed");
  }),
);
assert.equal(attempts, 3);
const controller = new AbortController();
controller.abort();
attempts = 0;
await assert.rejects(
  api.retryCvNetwork(
    async () => {
      attempts++;
      return "text";
    },
    undefined,
    controller.signal,
  ),
  { name: "AbortError" },
);
assert.equal(attempts, 0);
console.log(
  "PASS: interrupted downloads retry and recover; retries bounded; unreadable documents/update errors not retried; cancelled scans do not restart.",
);
