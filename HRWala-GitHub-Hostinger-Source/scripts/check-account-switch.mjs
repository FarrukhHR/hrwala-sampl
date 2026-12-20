import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

function harness(role, linked) {
  const records = new Map();
  const storage = {
    getItem: (key) => records.get(key) ?? null,
    setItem: (key, value) => records.set(key, value),
    removeItem: (key) => records.delete(key),
  };
  const calls = [],
    destinations = [];
  let user = { id: "source", email: "source@example.test" };
  const target = role === "employer" ? "candidate" : "employer";
  let verified = 0,
    signedOut = 0;
  const supabase = {
    auth: {
      getSession: async () => ({
        data: { session: { access_token: "test-session", expires_at: Date.now() / 1000 + 3600 } },
      }),
      getUser: async () => ({ data: { user } }),
      setSession: async (session) => {
        assert.equal(session.access_token, "target-access-token");
        verified++;
        return { data: { user: { id: "target" } }, error: null };
      },
    },
    functions: {
      invoke: async (_name, options) => {
        assert.equal(options.headers.Authorization, "Bearer test-session");
        calls.push(options.body.action);
        const data =
          options.body.action === "switch"
            ? linked
              ? {
                  role: target,
                  user_id: "target",
                  session: {
                    access_token: "target-access-token",
                    refresh_token: "target-refresh-token",
                  },
                }
              : { linked: false }
            : options.body.action === "prepare"
              ? { ticket: "test-link-ticket" }
              : { linked: true };
        return { data, error: null };
      },
    },
  };
  const exports = {};
  const code = ts.transpileModule(readFileSync("src/job-portal/account-controls.ts", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText;
  vm.runInNewContext(code, {
    exports,
    Date,
    AbortSignal,
    Error,
    JSON,
    localStorage: storage,
    sessionStorage: storage,
    window: { location: { assign: (path) => destinations.push(path) } },
    require: (name) =>
      name === "../supabase"
        ? { supabase }
        : {
            signOutCurrentAccount: async () => {
              signedOut++;
            },
          },
  });
  return {
    exports,
    records,
    calls,
    destinations,
    target,
    login: () => {
      user = { id: "target" };
    },
    counts: () => ({ verified, signedOut }),
  };
}

for (const role of ["candidate", "employer"]) {
  const first = harness(role, false);
  await first.exports.switchLinkedAccount(role);
  assert.deepEqual(first.calls, ["switch", "prepare"]);
  assert.equal(
    first.destinations[0],
    role === "candidate" ? "/login?intent=post&link=1" : "/login?intent=find&link=1",
  );
  assert.equal(first.counts().signedOut, 1);
  assert.equal(JSON.parse(first.records.get("hrwala-account-link")).targetRole, first.target);
  first.login();
  await first.exports.completePendingAccountLink();
  assert.equal(first.calls.at(-1), "complete");
  assert.equal(first.records.has("hrwala-account-link"), false);

  const repeat = harness(role, true);
  await repeat.exports.switchLinkedAccount(role);
  assert.deepEqual(repeat.calls, ["switch"]);
  assert.deepEqual(repeat.counts(), { verified: 1, signedOut: 0 });
  assert.equal(
    repeat.destinations[0],
    repeat.target === "employer" ? "/employer-dashboard" : "/dashboard",
  );
  assert.equal(
    repeat.destinations.some((path) => path.includes("/login")),
    false,
  );
}
console.log(
  "PASS: first switch opens opposite-role login and links once; repeat switches open its dashboard directly, in both directions.",
);
