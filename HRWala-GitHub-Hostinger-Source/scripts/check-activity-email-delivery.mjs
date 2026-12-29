import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";
const compile = (path) =>
  ts.transpileModule(fs.readFileSync(path, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
const branding = {},
  templates = {},
  profileTemplates = {};
new Function("exports", compile("supabase/functions/_shared/email-brand.ts"))(branding);
new Function("exports", "require", compile("supabase/functions/_shared/profile-job-email.ts"))(
  profileTemplates,
  () => branding,
);
new Function("exports", "require", compile("supabase/functions/_shared/activity-email.ts"))(
  templates,
  (name) => (name.includes("email-brand") ? branding : profileTemplates),
);
const context = {
  applicationId: "app 1",
  jobId: "job 2",
  jobTitle: "Designer <script>",
  companyName: "QA & Co",
  candidateName: "Candidate",
  conversation: "direct:thread",
  recipientRole: "employer",
  status: "Shortlisted",
  salary: "PKR 50,000 / month",
};
for (const kind of [
  "application_received",
  "application_confirmed",
  "application_status",
  "message",
]) {
  const mail = templates.activityEmail({ id: "event-1", kind, context });
  const url = new URL(mail.url);
  assert.equal(url.origin, "https://www.hrwala.net");
  assert.ok(!mail.html.includes("<script>"));
  assert.ok(mail.html.includes("&lt;script&gt;"));
  if (kind === "application_received") {
    assert.equal(url.pathname, "/employer-dashboard");
    assert.equal(url.searchParams.get("job"), "job 2");
    assert.equal(url.searchParams.get("application"), "app 1");
  }
  if (kind === "application_confirmed" || kind === "application_status") {
    assert.equal(url.pathname, "/dashboard");
    assert.equal(url.searchParams.get("tab"), "jobs");
    assert.equal(url.searchParams.get("view"), "applied");
  }
  if (kind === "message") {
    assert.equal(url.searchParams.get("conversation"), "direct:thread");
    assert.equal(url.searchParams.get("tab"), "messages");
  }
}
let handler,
  enabled = true,
  verified = true,
  providerOk = true,
  events = [],
  updates = [],
  requests = [];
const env = {
  INQUIRY_NOTIFY_FROM: "HRwala Website <inquiries@notify.hrwala.net>",
  ACTIVITY_CRON_SECRET: "private-test-token",
  RESEND_API_KEY: "test-key",
  SUPABASE_URL: "https://example.invalid",
  SUPABASE_SERVICE_ROLE_KEY: "private-test-service",
};
const admin = {
  rpc: async () => ({ data: events }),
  auth: {
    admin: {
      getUserById: async (id) => {
        assert.equal(id, "owner");
        return {
          data: {
            user: {
              email: "canonical@example.invalid",
              email_confirmed_at: verified ? "2026-12-29" : null,
            },
          },
        };
      },
    },
  },
  from: (table) =>
    table === "hrwala_notification_preferences"
      ? {
          select: () => ({
            eq: () => ({
              maybeSingle: async () => ({
                data: { application_updates: enabled, message_updates: enabled },
              }),
            }),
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
const smtpSent = [];
const workerModules = (name) =>
  name.includes("supabase-js")
    ? { createClient: () => admin }
    : name.includes("profile-job-alerts")
      ? {
          processProfileJobAlerts: async () => ({}),
          refreshProfileJobAlert: async (_admin, event) => event.context,
        }
      : name.includes("nodemailer")
        ? {
            default: {
              createTransport: () => ({
                verify: async () => true,
                sendMail: async (mail) => {
                  smtpSent.push(mail);
                  return { accepted: [mail.to], messageId: "smtp-test-id" };
                },
              }),
            },
          }
        : templates;
new Function(
  "exports",
  "require",
  "Deno",
  "fetch",
  compile("supabase/functions/activity-email-delivery/index.ts"),
)(
  {},
  workerModules,
  { env: { get: (key) => env[key] }, serve: (fn) => (handler = fn) },
  async (url, options) => {
    requests.push({ url, ...options });
    return Response.json(providerOk ? { id: "provider-1" } : { name: "rate_limit_exceeded" }, {
      status: providerOk ? 200 : 429,
    });
  },
);
assert.equal(
  (await handler(new Request("https://example.invalid", { method: "POST" }))).status,
  401,
);
const run = () =>
  handler(
    new Request("https://example.invalid", {
      method: "POST",
      headers: { "x-activity-secret": "private-test-token" },
      body: "{}",
    }),
  );
events = [
  { id: "event-1", kind: "application_received", context, recipient_id: "owner", attempts: 1 },
];
await run();
assert.equal(JSON.parse(requests[0].body).to[0], "canonical@example.invalid");
assert.equal(JSON.parse(requests[0].body).from, "HRwala <inquiries@notify.hrwala.net>");
assert.match(JSON.parse(requests[0].body).subject, /^New CV Received/);
assert.ok(JSON.parse(requests[0].body).html.includes("https://www.hrwala.net/assets/b7c26.png"));
assert.equal(requests[0].headers["Idempotency-Key"], "hrwala-activity/event-1");
assert.equal(updates.at(-1).delivery_status, "sent");
enabled = false;
requests = [];
await run();
assert.equal(requests.length, 0);
assert.equal(updates.at(-1).delivery_status, "skipped");
enabled = true;
verified = false;
await run();
assert.equal(requests.length, 0);
verified = true;
providerOk = false;
await run();
assert.equal(updates.at(-1).delivery_status, "failed");
assert.ok(Date.parse(updates.at(-1).next_attempt_at) > Date.now());
delete env.RESEND_API_KEY;
assert.equal((await run()).status, 503);
console.log(
  "Activity email templates and worker: correct dashboard links, escaping, verified canonical recipient, opt-out, authorization, idempotency and retries passed.",
);

env.ACTIVITY_SMTP_PASS = "test-mailbox-password";
enabled = true;
verified = true;
new Function(
  "exports",
  "require",
  "Deno",
  "fetch",
  compile("supabase/functions/activity-email-delivery/index.ts"),
)(
  {},
  workerModules,
  { env: { get: (key) => env[key] }, serve: (fn) => (handler = fn) },
  async () => {
    throw Error("Resend must not be used when mailbox SMTP is configured");
  },
);
assert.equal((await run()).status, 200);
assert.equal(smtpSent[0].from, "HRwala <hello@hrwala.net>");
assert.equal(smtpSent[0].to, "canonical@example.invalid");
assert.equal(smtpSent[0].messageId, "<hrwala-activity-event-1@hrwala.net>");
console.log(
  "Mailbox SMTP checks passed: hello@hrwala.net sender, HRwala display name, canonical recipient, stable Message-ID and no Resend fallback.",
);
