import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
const exports = {};
let requests = [],
  updates = [],
  enabled = true,
  providerOk = true;
const event = {
  id: "event-id",
  candidate_id: "candidate-id",
  application_id: "application-id",
  subject: "Shortlisted - HR Manager | HRwala",
  body: "Congratulations! You have been shortlisted.",
  status: "Shortlisted",
  attempts: 1,
};
const admin = {
  rpc: async () => ({ data: [event] }),
  auth: {
    admin: {
      getUserById: async () => ({
        data: { user: { email: "verified@example.test", email_confirmed_at: "2026-12-01" } },
      }),
    },
  },
  from: (table) =>
    table === "hrwala_notification_preferences"
      ? {
          select: () => ({
            eq: () => ({ maybeSingle: async () => ({ data: { application_updates: enabled } }) }),
          }),
        }
      : {
          update: (patch) => ({
            eq: async () => {
              updates.push(patch);
              return {};
            },
          }),
        },
};
const code = ts.transpileModule(
  readFileSync(
    new URL("../supabase/functions/_shared/status-email-delivery.ts", import.meta.url),
    "utf8",
  ),
  { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } },
).outputText;
new Function("exports", "Deno", "fetch", code)(
  exports,
  { env: { get: () => "test-adapter-token" } },
  async (url, options) => {
    requests.push({ url, ...options });
    return { ok: providerOk };
  },
);
assert.deepEqual(await exports.deliverStatusEmails(admin), { sent: 0, failed: 0, skipped: 0 });
assert.equal((await exports.deliverStatusEmails(admin, "https://adapter.example.test")).sent, 1);
const sent = JSON.parse(requests[0].body);
assert.equal(sent.to, "verified@example.test");
assert.equal(sent.template, "hrwala_application_status");
assert.match(sent.text, /shortlisted/);
assert.equal(requests[0].headers["Idempotency-Key"], "application-status:event-id");
assert.equal(updates.at(-1).delivery_status, "sent");
enabled = false;
requests = [];
assert.equal((await exports.deliverStatusEmails(admin, "https://adapter.example.test")).skipped, 1);
assert.equal(requests.length, 0);
enabled = true;
providerOk = false;
assert.equal((await exports.deliverStatusEmails(admin, "https://adapter.example.test")).failed, 1);
assert.equal(updates.at(-1).delivery_status, "failed");
assert.ok(Date.parse(updates.at(-1).next_attempt_at) > Date.now());
console.log(
  "Status email adapter checks passed: missing-provider no-op, verified recipient, status template, idempotency, opt-out and retry scheduling.",
);
