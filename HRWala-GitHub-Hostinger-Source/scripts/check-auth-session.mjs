import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
const source = readFileSync(new URL("../src/job-portal/auth-session.ts", import.meta.url), "utf8");
const code = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const records = new Map();
const storage = {
  get length() {
    return records.size;
  },
  key: (i) => [...records.keys()][i] || null,
  getItem: (key) => records.get(key) || null,
  setItem: (key, value) => records.set(key, value),
  removeItem: (key) => records.delete(key),
};
const key = "sb-test-auth-token";
const session = {
  access_token: "mock-token",
  expires_at: Date.now() / 1000 + 3600,
  user: { id: "old-id", email: "old@example.com" },
};
let result,
  refreshResult = {
    data: { user: null },
    error: { code: "fetch_failed", message: "Network unavailable" },
  },
  logoutFails = false,
  signouts = 0,
  events = [],
  route = "/employer-dashboard",
  requests = 0;
const supabase = {
  auth: {
    getUser: async (...args) => {
      requests++;
      return typeof result === "function" ? result(...args) : result;
    },
    refreshSession: async () => refreshResult,
    signOut: async () => {
      signouts++;
      if (logoutFails) throw new Error("Expired session");
      return { error: null };
    },
  },
};
const exports = {};
vm.runInNewContext(code, {
  exports,
  require: () => ({
    supabase,
    authStorageKey: key,
    clearLocalCandidateCvs: async () => {},
    removeProfilePhotos: async () => {},
  }),
  localStorage: storage,
  sessionStorage: storage,
  setTimeout,
  clearTimeout,
  Date,
  CustomEvent: class {
    constructor(type) {
      this.type = type;
    }
  },
  PopStateEvent: class {
    constructor(type) {
      this.type = type;
    }
  },
  window: {
    location: {
      get pathname() {
        return route;
      },
    },
    dispatchEvent: (event) => events.push(event.type),
  },
  history: {
    replaceState: (_s, _t, path) => {
      route = path;
    },
  },
});
function seed() {
  records.clear();
  events = [];
  route = "/employer-dashboard";
  records.set(key, JSON.stringify(session));
  records.set(
    "hrwala-employer-draft",
    JSON.stringify({ email: session.user.email, profileComplete: "true" }),
  );
  records.set("hrwala-portal-role", "employer");
  records.set(
    "hrwala-account-roles",
    JSON.stringify({ "old@example.com": "employer", "other@example.com": "candidate" }),
  );
  records.set(
    "hrwala-remember-login",
    JSON.stringify({
      employer: { email: "old@example.com", remember: true },
      candidate: { email: "other@example.com", remember: true },
    }),
  );
}
seed();
result = { data: { user: session.user }, error: null };
await Promise.all([exports.getVerifiedAuthUser(), exports.getVerifiedAuthUser()]);
assert.equal(requests, 1);
assert.ok(records.has(key));
assert.equal(events.includes("hrwala-account-deleted"), false);
seed();
result = {
  data: { user: null },
  error: { code: "user_not_found", message: "User from sub claim in JWT does not exist" },
};
logoutFails = true;
assert.equal(await exports.getVerifiedAuthUser(), null);
assert.equal(records.has(key), false);
assert.equal(records.has("hrwala-employer-draft"), false);
assert.equal(route, "/");
assert.equal(events.filter((x) => x === "hrwala-account-deleted").length, 1);
assert.deepEqual(JSON.parse(records.get("hrwala-account-roles")), {
  "other@example.com": "candidate",
});
assert.ok(JSON.parse(records.get("hrwala-remember-login")).candidate);
seed();
result = { data: { user: null }, error: { code: "fetch_failed", message: "Network unavailable" } };
await exports.getVerifiedAuthUser();
assert.ok(records.has(key));
assert.equal(events.includes("hrwala-account-deleted"), false);
seed();
result = {
  data: { user: null },
  error: { code: "refresh_token_already_used", message: "Token has already been used" },
};
refreshResult = {
  data: { user: session.user, session: { access_token: "refreshed-token" } },
  error: null,
};
await exports.getVerifiedAuthUser();
assert.ok(records.has(key));
assert.equal(events.includes("hrwala-account-deleted"), false);
seed();
result = { data: { user: null }, error: { code: "bad_jwt", message: "Invalid JWT" } };
refreshResult = {
  data: { user: null },
  error: { code: "fetch_failed", message: "Network unavailable" },
};
await exports.getVerifiedAuthUser();
assert.ok(records.has(key));
assert.equal(events.includes("hrwala-account-deleted"), false);
const oldSignouts = signouts;
await exports.signOutCurrentAccount();
assert.equal(signouts, oldSignouts + 1);
assert.equal(records.has(key), false); // Logout works even if the stale session's revoke request fails.
console.log(
  "Auth session checks passed: verified sessions, deduplicated requests, deleted-account cleanup/popup, unaffected remembered users, offline handling and reliable local logout.",
);

seed();
logoutFails = false;
let releaseOld;
const nextSession = {
  ...session,
  access_token: "new-token",
  user: { id: "new-id", email: "new@example.com" },
};
result = (token) =>
  token === "mock-token"
    ? new Promise((resolve) => {
        releaseOld = resolve;
      })
    : Promise.resolve({ data: { user: nextSession.user }, error: null });
const stale = exports.getVerifiedAuthUser();
records.set(key, JSON.stringify(nextSession));
const fresh = exports.getVerifiedAuthUser();
assert.notEqual(stale, fresh, "Different sessions must not share an old verification request");
assert.equal((await fresh).id, "new-id");
const before = signouts;
releaseOld({ data: { user: null }, error: { code: "user_not_found", message: "User not found" } });
assert.equal((await stale).id, "new-id");
assert.equal(signouts, before);
assert.ok(records.has(key));
assert.equal(events.includes("hrwala-account-deleted"), false);
console.log(
  "PASS auth race: stale previous-account checks cannot redirect or sign out a newly authenticated account.",
);
