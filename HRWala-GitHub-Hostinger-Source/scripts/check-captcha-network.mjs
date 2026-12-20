import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
const code = ts.transpileModule(readFileSync("src/job-portal/captcha-loader.ts", "utf8"), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { createCaptchaLoader } = await import(
  "data:text/javascript;base64," + Buffer.from(code).toString("base64")
);
let now = 0,
  id = 0;
const timers = new Map(),
  scripts = [];
globalThis.window = {
  setTimeout(fn, delay) {
    timers.set(++id, { fn, at: now + delay });
    return id;
  },
  clearTimeout(id) {
    timers.delete(id);
  },
};
globalThis.document = {
  createElement() {
    return {
      remove() {
        this.removed = true;
      },
    };
  },
  head: {
    appendChild(script) {
      scripts.push(script);
    },
  },
};
const advance = (ms) => {
  now += ms;
  for (const [id, timer] of timers)
    if (timer.at <= now) {
      timers.delete(id);
      timer.fn();
    }
};
const load = createCaptchaLoader("turnstile");
const a = load(),
  b = load();
assert.equal(a, b);
assert.equal(scripts.length, 1);
advance(16000);
assert.ok(!scripts[0].removed, "Slow script remains in flight after the old 15 second limit");
window.turnstile = { render() {}, remove() {} };
scripts[0].onload();
assert.equal(await a, window.turnstile);
assert.equal(await b, window.turnstile);
delete window.turnstile;
const retry = createCaptchaLoader("turnstile");
const first = retry();
const rejected = assert.rejects(first, /connect/);
scripts.at(-1).onerror();
await rejected;
const second = retry();
window.turnstile = { render() {}, remove() {} };
scripts.at(-1).onload();
assert.equal(await second, window.turnstile);
delete window.turnstile;
const timeout = createCaptchaLoader("turnstile");
const overdue = timeout();
const expired = assert.rejects(overdue, /timed out/);
advance(60000);
await expired;
assert.ok(scripts.at(-1).removed);
const signup = readFileSync("src/job-portal/PortalLoginPage.tsx", "utf8");
assert.ok(signup.includes('cvAutofill.current.cvFetched !== "true"'));
assert.ok(!/^import .*\{.*parseCvText.*from/m.test(signup), "Parser must not block loading login");
assert.ok(
  !readFileSync("src/job-portal/JobPortalGate.tsx", "utf8").includes("Loading your page..."),
);
console.log(
  "PASS slow-network CAPTCHA: shared script, >15 second load, failed-load recovery, bounded timeout; scan-required signup and lightweight login imports preserved.",
);

assert.ok(!signup.includes(">Cancel scan</button>"));
assert.ok(signup.includes('import { readCvText } from \"./cv-text\"'));
