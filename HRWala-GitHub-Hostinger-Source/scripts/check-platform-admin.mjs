import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";
const compile = (s) =>
  ts.transpileModule(s, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  }).outputText;
const load = (s) =>
  import("data:text/javascript;base64," + Buffer.from(compile(s)).toString("base64"));
const { scopedStorage } = await load(fs.readFileSync("src/job-portal/admin-workspace.ts", "utf8"));
const map = new Map([["admin-auth", "admin-session"]]);
const store = {
  get length() {
    return map.size;
  },
  key: (i) => [...map.keys()][i] ?? null,
  getItem: (k) => map.get(k) ?? null,
  setItem: (k, v) => map.set(k, v),
  removeItem: (k) => map.delete(k),
  clear: () => map.clear(),
};
const a = scopedStorage(store, "a:"),
  b = scopedStorage(store, "b:");
a.setItem("auth", "user-one");
b.setItem("auth", "user-two");
assert.equal(a.getItem("auth"), "user-one");
assert.equal(b.getItem("auth"), "user-two");
a.clear();
assert.equal(store.getItem("admin-auth"), "admin-session");
assert.equal(b.getItem("auth"), "user-two");
assert.equal(a.length, 0);
let handler,
  allowed = false,
  user = null,
  rpcCalls = 0;
const service = {
  auth: { getUser: async () => ({ data: { user }, error: null }) },
  from: () => ({
    select: () => ({
      eq: () => ({
        maybeSingle: async () => ({
          data: allowed ? { user_id: user.id, email: user.email } : null,
          error: null,
        }),
      }),
    }),
  }),
  rpc: async (name, args) => {
    rpcCalls++;
    assert.equal(name, "hrwala_admin_user_page");
    assert.equal(args.role_filter, "employer");
    return { data: { users: [], count: 0 }, error: null };
  },
};
globalThis.__adminService = service;
globalThis.Deno = {
  env: { get: () => "" },
  serve: (fn) => {
    handler = fn;
  },
};
let edge = fs.readFileSync("supabase/functions/admin-control/index.ts", "utf8");
edge = edge
  .replace(/import .*?;\r?\n/, "")
  .replace(/const service=createClient[^\n]+/, "const service=globalThis.__adminService;");
await load(edge);
const request = (body, origin = "https://hrwala.net") =>
  handler(
    new Request("https://example.test/admin-control", {
      method: "POST",
      headers: { origin, authorization: "Bearer fake" },
      body: JSON.stringify(body),
    }),
  );
assert.equal((await request({ action: "users" })).status, 401);
user = {
  id: "00000000-0000-0000-0000-000000000001",
  email: "test@example.test",
  email_confirmed_at: "2026-01-01",
};
assert.equal((await request({ action: "users" })).status, 403);
assert.equal(rpcCalls, 0);
allowed = true;
assert.equal((await request({ action: "users", role: "employer" })).status, 200);
assert.equal(rpcCalls, 1);
assert.equal((await request({ action: "users" }, "https://other.test")).status, 403);
assert.equal((await request({ action: "detail", target: "not-an-id" })).status, 400);
user.banned_until = "2099-01-01";
assert.equal((await request({ action: "users" })).status, 401);
const sql = fs.readFileSync("supabase/migrations/20261214_platform_admin.sql", "utf8");
for (const name of [
  "hrwala_admin_user_page",
  "hrwala_admin_save_profile",
  "hrwala_grant_platform_admin",
  "hrwala_admin_end_session",
])
  assert.match(
    sql,
    new RegExp(
      "revoke all on function public\\." + name + "[\\s\\S]*?from public,anon,authenticated",
    ),
  );
console.log(
  "PASS admin authorization: unauthenticated, non-admin, foreign origin, invalid target and banned account rejected; service route allowed; workspace caches isolated.",
);

let apiError = {
  context: new Response(
    JSON.stringify({ code: "NOT_FOUND", message: "Requested function was not found" }),
    { status: 404 },
  ),
};
globalThis.__adminApiMock = {
  functions: { invoke: async () => ({ data: null, error: apiError }) },
};
const apiSource = fs
  .readFileSync("src/job-portal/admin-api.ts", "utf8")
  .replace(/import .*?;\r?\n/, "const supabase=globalThis.__adminApiMock;\n");
const api = await load(apiSource);
await assert.rejects(() => api.adminRequest("users"), /not deployed/);
apiError = { context: new Response("{}", { status: 401 }) };
await assert.rejects(() => api.adminRequest("users"), /Sign out/);
apiError = { context: new Response("{}", { status: 403 }) };
await assert.rejects(() => api.adminRequest("users"), /does not have access/);
apiError = {};
await assert.rejects(() => api.adminRequest("users"), /must be deployed/);
console.log(
  "PASS admin error diagnostics: missing function, expired login, unauthorized account and connection failure.",
);
