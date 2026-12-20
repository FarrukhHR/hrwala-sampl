import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";
import vm from "node:vm";
const compile = (source) =>
  ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
async function run(href, user, pending = null) {
  const records = new Map();
  if (pending) records.set("hrwala-oauth-intent", JSON.stringify(pending));
  const storage = {
    getItem: (key) => records.get(key) || null,
    setItem: (key, value) => records.set(key, value),
    removeItem: (key) => records.delete(key),
  };
  const intent = {};
  vm.runInNewContext(compile(fs.readFileSync("src/job-portal/auth-intent.ts", "utf8")), {
    exports: intent,
    sessionStorage: storage,
    Date,
    URL,
    URLSearchParams,
  });
  let effect,
    destination = "",
    error = "";
  const location = new URL(href),
    exports = {};
  const requireMock = (name) => {
    if (name === "react")
      return {
        useEffect: (fn) => {
          effect = fn;
        },
      };
    if (name === "../supabase") {
      const subscription = { unsubscribe() {} };
      const auth = { onAuthStateChange: () => ({ data: { subscription } }) };
      return { supabase: { auth } };
    }
    if (name === "./auth-intent") return intent;
    if (name === "./auth-session") return { getVerifiedAuthUser: async () => user };
    if (name === "./auth-role")
      return {
        resolveUserRole: (user) => user.user_metadata?.portal_role,
        setPendingAuthError: (text) => {
          error = text;
        },
      };
    return { redirectPlatformAdmin: async () => false };
  };
  vm.runInNewContext(compile(fs.readFileSync("src/job-portal/AuthReturnHandler.tsx", "utf8")), {
    exports,
    location,
    URL,
    URLSearchParams,
    sessionStorage: storage,
    PopStateEvent: class {},
    history: {
      replaceState: (_state, _title, path) => {
        destination = path;
      },
    },
    window: { setTimeout, dispatchEvent() {}, addEventListener() {}, removeEventListener() {} },
    require: requireMock,
  });
  exports.default();
  const cleanup = effect();
  await new Promise((resolve) => setTimeout(resolve, 25));
  cleanup();
  return { destination, error, pending: intent.readOAuthIntent() };
}
const candidate = { email_confirmed_at: "2026-01-01", user_metadata: { portal_role: "candidate" } };
assert.equal(
  (await run("https://www.hrwala.net/#access_token=test", candidate)).destination,
  "/dashboard",
);
assert.equal(
  (await run("https://www.hrwala.net/", candidate)).destination,
  "",
  "Ordinary signed-in homepage visits must remain on the homepage",
);
assert.equal(
  (
    await run("https://www.hrwala.net/?code=test", {
      ...candidate,
      user_metadata: { portal_role: "employer" },
    })
  ).destination,
  "/employer-dashboard",
);
assert.equal(
  (await run("https://www.hrwala.net/#access_token=test&type=recovery", candidate)).destination,
  "",
  "Password recovery must not be hijacked",
);
assert.equal(
  (
    await run(
      "https://www.hrwala.net/",
      { ...candidate, user_metadata: {} },
      { role: "candidate", createdAt: Date.now() },
    )
  ).destination,
  "/dashboard",
);
assert.equal(
  (
    await run("https://www.hrwala.net/", candidate, {
      role: "candidate",
      createdAt: Date.now() - 3600000,
    })
  ).destination,
  "",
);
assert.equal(
  (await run("https://www.hrwala.net/#error=access_denied&error_description=Cancelled", null))
    .destination,
  "/login",
);
console.log(
  "PASS auth return: Google/email homepage fallback, PKCE callback, preserved recovery, ordinary homepage and expired intents.",
);
const gate = fs.readFileSync("src/job-portal/JobPortalGate.tsx", "utf8");
const ast = ts.createSourceFile("gate.tsx", gate, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
let check;
function visit(node) {
  if (
    ts.isVariableDeclaration(node) &&
    node.name.getText(ast) === "check" &&
    node.initializer?.getText(ast).includes("getVerifiedAuthUser")
  )
    check = node.initializer.getText(ast);
  ts.forEachChild(node, visit);
}
visit(ast);
assert.ok(check);
async function verify(user, stored) {
  let route = "",
    problem = false,
    access = "";
  const ctx = {
    getVerifiedAuthUser: async () => user,
    hasStoredAuthSession: () => stored,
    active: true,
    setAuthProblem: (value) => {
      problem = value;
    },
    setAccess: (value) => {
      access = value;
    },
    setTimeout: () => 0,
    sessionStorage: { setItem() {} },
    path: "/dashboard",
    routePath: "/dashboard",
    dashboardPath: () => true,
    employerDashboardPath: () => false,
    candidatesPath: () => false,
    window: { location: { pathname: "/dashboard", search: "", hash: "" }, dispatchEvent() {} },
    history: {
      replaceState: (_state, _title, path) => {
        route = path;
      },
    },
    PopStateEvent: class {},
    retryTimer: undefined,
  };
  const fn = vm.runInNewContext(
    "(" +
      compile("const verify=" + check)
        .replace("const verify =", "")
        .replace(/;\s*$/, "") +
      ")",
    ctx,
  );
  await fn();
  return { route, problem, access };
}
assert.equal((await verify(null, true)).route, "");
assert.equal((await verify(null, true)).problem, true);
assert.equal((await verify(null, false)).route, "/login?intent=find");
assert.equal((await verify(candidate, true)).access, "allowed");
console.log(
  "PASS dashboard gate: temporary verification failure preserves session; confirmed signed-out users go to login.",
);
