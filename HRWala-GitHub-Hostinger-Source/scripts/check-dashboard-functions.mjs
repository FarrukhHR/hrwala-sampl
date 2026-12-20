import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
const sourceId = "11111111-1111-4111-8111-111111111111";
const linkedId = "22222222-2222-4222-8222-222222222222";
let linked = true;
let stale = false;
let deleted = "";
let generatedFor = "";
let wrongSessionUser = false;
const account = {
  id: sourceId,
  email: "source@gmail.com",
  email_confirmed_at: "2026-12-01",
  get last_sign_in_at() {
    return new Date(Date.now() - (stale ? 3600000 : 1000)).toISOString();
  },
};
const admin = {
  auth: {
    verifyOtp: async ({ token_hash }) => {
      assert.equal(token_hash, "one-time-test-token");
      return {
        data: {
          user: { id: wrongSessionUser ? sourceId : linkedId },
          session: { access_token: "target-access-token", refresh_token: "target-refresh-token" },
        },
        error: null,
      };
    },
    getUser: async (token) =>
      token === "valid" ? { data: { user: account } } : { data: { user: null }, error: {} },
    admin: {
      getUserById: async () => ({
        data: {
          user: { id: linkedId, email: "hiring@hrwala.net", email_confirmed_at: "2026-12-01" },
        },
      }),
      generateLink: async ({ email }) => {
        generatedFor = email;
        return {
          data: { user: { id: linkedId }, properties: { hashed_token: "one-time-test-token" } },
        };
      },
      deleteUser: async (id) => {
        deleted = id;
        return {};
      },
    },
  },
  rpc: async (name, args) => ({
    data:
      name === "hrwala_control_role"
        ? args.target === sourceId
          ? "candidate"
          : "employer"
        : name === "hrwala_owned_storage"
          ? []
          : true,
  }),
  from: () => ({
    select: () => ({
      eq: () => ({
        maybeSingle: async () => ({
          data: linked ? { candidate_id: sourceId, employer_id: linkedId } : null,
        }),
      }),
    }),
    insert: async () => ({}),
  }),
};
const shared = {};
new Function(
  "exports",
  ts.transpileModule(
    readFileSync(new URL("../supabase/functions/_shared/job-matching.ts", import.meta.url), "utf8"),
    { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } },
  ).outputText,
)(shared);
function handlerFor(name, env = {}) {
  let handler;
  const Deno = {
    env: {
      get: (key) =>
        env[key] ||
        {
          SUPABASE_URL: "https://example.supabase.co",
          SUPABASE_SERVICE_ROLE_KEY: "test-server-only-key",
        }[key],
    },
    serve: (value) => {
      handler = value;
    },
  };
  const code = ts.transpileModule(
    readFileSync(new URL(`../supabase/functions/${name}/index.ts`, import.meta.url), "utf8"),
    { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } },
  ).outputText;
  new Function("require", "Deno", "exports", "fetch", code)(
    (id) => (id.includes("supabase-js") ? { createClient: () => admin } : shared),
    Deno,
    {},
    () => {
      throw new Error("Unexpected live provider request");
    },
  );
  return handler;
}
const control = handlerFor("account-control");
const request = (action, body = {}, headers = {}) =>
  new Request("https://example.supabase.co/functions/v1/account-control", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer valid",
      Origin: "https://hrwala.net",
      ...headers,
    },
    body: JSON.stringify({ action, ...body }),
  });
assert.equal(
  (await control(request("switch", {}, { Origin: "https://untrusted.example" }))).status,
  403,
);
assert.equal(
  (await control(request("switch", {}, { Authorization: "Bearer invalid" }))).status,
  401,
);
const switched = await (
  await control(request("switch", { target: "attacker-controlled-id" }))
).json();
assert.equal(switched.token_hash, "one-time-test-token");
assert.equal(generatedFor, "hiring@hrwala.net");
assert.equal(switched.role, "employer");
const handoff = await (await control(request("switch", { handoff: "session" }))).json();
assert.equal(handoff.user_id, linkedId);
assert.equal(handoff.session.access_token, "target-access-token");
assert.equal(handoff.token_hash, undefined);
wrongSessionUser = true;
assert.equal((await control(request("switch", { handoff: "session" }))).status, 400);
wrongSessionUser = false;
linked = false;
assert.deepEqual(await (await control(request("switch"))).json(), { linked: false });
linked = true;
assert.equal((await control(request("delete"))).status, 403);
assert.equal(deleted, "");
stale = true;
assert.equal((await control(request("delete", { confirm: "DELETE" }))).status, 403);
assert.equal(deleted, "");
stale = false;
const deletionBlocked = await control(request("delete", { confirm: "DELETE" }));
assert.equal(deletionBlocked.status, 403);
assert.equal(
  (await deletionBlocked.json()).error,
  "You cannot delete your profile as this feature is disabled by HRwala Team.",
);
assert.equal(deleted, "");
const search = handlerFor("search-expansion");
assert.equal(
  (await (await search(request("search", { query: "HR" }))).json()).mode,
  "related-keywords",
);
const delivery = handlerFor("job-alert-delivery", { ALERT_CRON_SECRET: "private-scheduler-key" });
assert.equal((await delivery(new Request("https://example.test", { method: "POST" }))).status, 401);
assert.equal(
  (
    await delivery(
      new Request("https://example.test", {
        method: "POST",
        headers: { "x-alert-cron-secret": "private-scheduler-key" },
      }),
    )
  ).status,
  503,
);
const malformed = shared.normalizeAlertRule({
  enabled: true,
  keywords: { injected: true },
  phone: 123,
  email: "true",
  frequency: "invalid",
});
assert.equal(malformed.keywords, "");
assert.equal(malformed.email, false);
assert.equal(shared.matchesAlert({}, malformed), false);
console.log(
  "Edge Function checks passed: verified identity, origin, server-resolved link target, recent-sign-in deletion, missing-provider fallback, scheduler authentication and malformed preference handling. No live account/provider calls.",
);
