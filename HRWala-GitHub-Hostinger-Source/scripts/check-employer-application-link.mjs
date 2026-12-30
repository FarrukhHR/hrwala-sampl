import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
const source = readFileSync("src/job-portal/employer-application-link.ts", "utf8");
const exports = {};
new Function(
  "exports",
  ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText,
)(exports);
const resolve = exports.resolveEmployerApplicationLink,
  apps = [
    { id: "a", jobId: "j", candidateName: "A" },
    { id: "b", jobId: "j", candidateName: "B" },
    { id: "c", jobId: "other", candidateName: "C" },
  ];
assert.equal(resolve("?tab=candidates&job=j&application=b", apps).application.id, "b");
assert.equal(resolve("?job=j", apps), null);
assert.equal(resolve("?job=other&application=b", apps), null);
assert.equal(resolve("?application=unauthorized", apps), null);
assert.equal(resolve("?application=a", apps).application.jobId, "j");
assert.equal(resolve("?application=a", []), null);
assert.notEqual(resolve("?application=a", apps).key, resolve("?application=b", apps).key);
console.log(
  "PASS: exact emailed applicant selected; job-only links stay lists; mismatched/unavailable candidates never opened; delayed loads and same-tab targets resolve correctly.",
);
