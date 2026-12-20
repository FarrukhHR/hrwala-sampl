// Execute the Edge handler with mocked auth, database and email delivery.
// No requests or emails leave this process.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
const source = readFileSync(
  new URL("../supabase/functions/support-notify/index.ts", import.meta.url),
  "utf8",
).replace(/^import .*;\r?\n/gm, "");
const code = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None },
}).outputText;
let handler,
  scenario,
  deliveries = [],
  claimed = new Set();
const user = { id: "user", email: "user@example.com", email_confirmed_at: "2026-01-01" };
const admin = { id: "admin", email: "hello@hrwala.net", email_confirmed_at: "2026-01-01" };
const ticket = {
  id: "ticket",
  user_id: "user",
  user_email: "spoofed@example.com",
  user_name: "User",
  subject: "Help",
  category: "Support",
  portal_role: "candidate",
};
const messages = [
  { id: "user-message", sender_id: "user", sender_type: "user", body: "Question" },
  { id: "admin-message", sender_id: "admin", sender_type: "admin", body: "Answer" },
];
const feedback = {
  id: "feedback",
  user_id: "user",
  user_email: "spoofed@example.com",
  portal_role: "candidate",
  service_topic: "Website",
  message: "Feedback",
};
const service = {
  auth: { admin: { getUserById: async () => ({ data: { user }, error: null }) } },
  rpc: async (name, { delivery_key }) => {
    if (scenario.dbFailure) return { error: new Error("Unavailable") };
    if (name.includes("release")) {
      claimed.delete(delivery_key);
      return { error: null };
    }
    const data = !claimed.has(delivery_key);
    claimed.add(delivery_key);
    return { data, error: null };
  },
  from: (table) => ({
    select() {
      return this;
    },
    eq() {
      return this;
    },
    single: async () => ({ data: table.includes("feedback") ? feedback : ticket, error: null }),
    order: async () => ({ data: messages, error: null }),
  }),
};
const caller = {
  auth: { getUser: async () => ({ data: { user: scenario.user }, error: null }) },
  rpc: async () => ({ data: scenario.user?.id === "admin", error: null }),
};
vm.runInNewContext(code, {
  Deno: {
    env: {
      get: (name) =>
        ({
          SUPABASE_URL: "https://example.test",
          SUPABASE_ANON_KEY: "anon",
          SUPABASE_SERVICE_ROLE_KEY: "service",
          RESEND_API_KEY: "mock-only",
        })[name],
    },
    serve: (fn) => {
      handler = fn;
    },
  },
  createClient: (_url, key) => (key === "service" ? service : caller),
  nodemailer: {},
  Response,
  Request,
  console,
  fetch: async (_url, options) => {
    deliveries.push(JSON.parse(options.body));
    return new Response('{"id":"mock"}', { status: 200 });
  },
});
async function invoke(identity, payload, extra = {}) {
  scenario = { user: identity, ...extra };
  return handler(
    new Request("https://example.test/support-notify", {
      method: "POST",
      headers: { Authorization: "Bearer mock", "Content-Type": "application/json" },
      body: typeof payload === "string" ? payload : JSON.stringify(payload),
    }),
  );
}
const event = { event: "user_query", ticketId: "ticket", messageId: "user-message" };
assert.equal((await invoke(null, event)).status, 401);
assert.equal((await invoke({ ...user, email_confirmed_at: null }, event)).status, 401);
assert.equal((await invoke(user, { ...event, event: "admin_reply" })).status, 403);
assert.equal(
  (await invoke({ ...user, email: "%@hrwala.net" }, { ...event, event: "admin_reply" })).status,
  403,
);
assert.equal((await invoke({ ...user, id: "other" }, event)).status, 404);
assert.equal((await invoke(user, { ...event, messageId: "admin-message" })).status, 404);
assert.equal(deliveries.length, 0);
assert.equal((await (await invoke(user, event)).json()).sent, true);
assert.equal(deliveries[0].reply_to, user.email);
assert.equal((await (await invoke(user, event)).json()).skipped, true);
assert.equal(deliveries.length, 1);
assert.equal(
  (
    await (
      await invoke(admin, { event: "admin_reply", ticketId: "ticket", messageId: "admin-message" })
    ).json()
  ).sent,
  true,
);
assert.deepEqual(deliveries[1].to, [user.email]); // Canonical verified owner, not the spoofable ticket field.
assert.equal(
  (await invoke(user, { event: "feedback", feedbackId: "feedback" }, { dbFailure: true })).status,
  500,
);
assert.equal(deliveries.length, 2);
assert.equal((await invoke(user, "{")).status, 400);
assert.equal((await invoke(user, "x".repeat(8193))).status, 413);
console.log(
  "Support security checks passed: verified auth, admin authorization, sender/recipient ownership, deduplication, failure handling and input limits.",
);
