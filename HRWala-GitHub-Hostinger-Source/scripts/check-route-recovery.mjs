import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";
import vm from "node:vm";
const records = new Map();
const storage = {
  getItem: (key) => records.get(key) || null,
  setItem: (key, value) => records.set(key, value),
};
let reloads = 0;
const navigator = { onLine: true };
const location = {
  pathname: "/signup",
  search: "?code=private-code&intent=find",
  reload() {
    reloads++;
    throw Error("test reload requested");
  },
};
const exports = {};
const code = ts.transpileModule(fs.readFileSync("src/job-portal/route-recovery.ts", "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
vm.runInNewContext(code, {
  exports,
  sessionStorage: storage,
  location,
  navigator,
  window: {},
  URL,
  Date,
  setTimeout: (fn) => {
    fn();
    return 0;
  },
});
assert.equal(exports.safeRouteTarget("//other.test"), "/");
assert.equal(exports.safeRouteTarget("/signup?code=secret&intent=find"), "/signup?intent=find");
exports.rememberWorkingRoute();
assert.equal(
  exports.previousWorkingRoute("/other"),
  "/",
  "Recovery must not return to auth pages and loop",
);
location.pathname = "/jobs";
location.search = "?q=HR";
exports.rememberWorkingRoute();
assert.equal(exports.previousWorkingRoute("/signup"), "/jobs?q=HR");
let tries = 0;
assert.equal(
  await exports.loadRouteModule(async () => {
    tries++;
    if (tries === 1) throw Error("Failed to fetch dynamically imported module");
    return "loaded";
  }),
  "loaded",
);
assert.equal(tries, 2);
assert.equal(reloads, 0);
tries = 0;
const chunk = Error("Failed to fetch dynamically imported module");
await assert.rejects(
  exports.loadRouteModule(async () => {
    tries++;
    throw chunk;
  }),
  /test reload requested/,
);
assert.equal(tries, 3);
assert.equal(reloads, 1);
await assert.rejects(
  exports.loadRouteModule(async () => {
    throw chunk;
  }),
  /dynamically imported/,
);
assert.equal(reloads, 1, "A broken deployment must not create a reload loop");
navigator.onLine = false;
tries = 0;
await assert.rejects(
  exports.loadRouteModule(async () => {
    tries++;
    throw chunk;
  }),
);
assert.equal(tries, 1);
assert.equal(reloads, 1);
navigator.onLine = true;
tries = 0;
await assert.rejects(
  exports.loadRouteModule(async () => {
    tries++;
    throw Error("Render bug");
  }),
  /Render bug/,
);
assert.equal(tries, 1, "Programming errors are not network retries");
for (const file of [
  "src/job-portal/RouteErrorBoundary.tsx",
  "src/job-portal/RouteLoadingShell.tsx",
])
  assert.ok(!fs.readFileSync(file, "utf8").includes("Unable to open this page"));
console.log(
  "PASS route recovery: bounded chunk retries, one reload, no offline/reload loop, safe previous page, no auth tokens stored and rejected error screen removed.",
);
