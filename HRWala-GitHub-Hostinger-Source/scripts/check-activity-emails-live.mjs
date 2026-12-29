// Live end-to-end check uses only Resend's documented delivered+label@resend.dev sink.
// A closed synthetic job never appears in public listings. QA records are removed in finally.
import fs from "node:fs";
import assert from "node:assert/strict";
import { randomUUID, randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
const env = {};
for (const file of [".env", ".env.local"])
  for (const m of fs.readFileSync(file, "utf8").matchAll(/^\s*([A-Z_]+)\s*=\s*(.*)$/gm))
    env[m[1]] = m[2].trim().replace(/^['"]|['"]$/g, "");
const admin = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const run = randomBytes(6).toString("hex"),
  jobId = `qa-activity-${run}`,
  appId = `qa-application-${run}`;
const users = [];
const check = (result) => {
  if (result.error) throw new Error(result.error.message);
  return result.data;
};
try {
  for (const role of ["employer", "candidate"]) {
    const data = check(
      await admin.auth.admin.createUser({
        email: `delivered+hrwala-${role}-${run}@resend.dev`,
        email_confirm: true,
        password: `Qa!${randomBytes(20).toString("hex")}`,
        user_metadata: { portal_role: role, full_name: `Activity QA ${role}` },
      }),
    );
    users.push(data.user.id);
  }
  const [employer, candidate] = users;
  check(
    await admin
      .from("hrwala_jobs")
      .insert({
        id: jobId,
        employer_id: employer,
        status: "Closed",
        payload: {
          jobTitle: "Activity QA Designer",
          companyName: "Activity QA Company",
          location: "Lahore",
          country: "Pakistan",
          jobType: "Full-time",
          salaryRange: "PKR 50,000 / month",
          timeline: "2020-01-01",
        },
      }),
  );
  check(
    await admin
      .from("hrwala_job_applications")
      .insert({
        id: appId,
        job_id: jobId,
        candidate_id: candidate,
        kind: "profile",
        payload: { candidateName: "Activity QA Candidate" },
      }),
  );
  for (const status of ["Viewed", "Shortlisted"])
    check(await admin.from("hrwala_job_applications").update({ status }).eq("id", appId));
  for (const sender_id of users)
    check(
      await admin
        .from("hrwala_messages")
        .insert({
          id: randomUUID(),
          application_id: appId,
          sender_id,
          body: "Synthetic activity delivery test",
        }),
    );
  const thread = check(
    await admin
      .from("hrwala_direct_threads")
      .insert({ employer_id: employer, candidate_id: candidate })
      .select("id")
      .single(),
  );
  for (const sender_id of users)
    check(
      await admin
        .from("hrwala_direct_messages")
        .insert({ thread_id: thread.id, sender_id, body: "Synthetic direct message test" }),
    );
  let delivered = false;
  for (let i = 0; i < 24; i++) {
    const rows = check(
      await admin
        .from("hrwala_activity_emails")
        .select("kind,recipient_id,context,delivery_status,last_error,provider_id")
        .in("recipient_id", users),
    );
    assert.equal(rows.length, 8);
    assert.equal(
      rows.filter((e) => e.kind === "application_received" && e.recipient_id === employer).length,
      1,
    );
    assert.equal(
      rows.filter((e) => e.kind === "application_confirmed" && e.recipient_id === candidate).length,
      1,
    );
    assert.equal(
      rows.filter((e) => e.kind === "application_status" && e.recipient_id === candidate).length,
      2,
    );
    const failed = rows.filter((e) => e.delivery_status === "failed");
    if (failed.length)
      throw new Error("Provider delivery failed: " + failed.map((e) => e.last_error).join(","));
    const sent = rows.filter((e) => e.delivery_status === "sent" && e.provider_id).length;
    if (i === 0 || sent > 0) console.log(`QA queue: ${sent}/8 accepted by email provider.`);
    if (sent === 8) {
      delivered = true;
      break;
    }
    await new Promise((r) => setTimeout(r, 5000));
  }
  assert.ok(delivered, "Scheduled worker did not process the QA queue within two minutes");
  console.log(
    "Live activity check passed: apply confirmations, employer applicant links, Viewed/Shortlisted and bidirectional application/direct message emails accepted for test recipients.",
  );
} finally {
  check(await admin.from("hrwala_job_applications").delete().eq("id", appId));
  check(await admin.from("hrwala_jobs").delete().eq("id", jobId));
  for (const id of users) check(await admin.auth.admin.deleteUser(id));
  console.log("Synthetic QA users, closed job, applications and activity rows cleaned up.");
}
