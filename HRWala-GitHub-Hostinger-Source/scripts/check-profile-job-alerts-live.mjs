import fs from "node:fs";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import ts from "typescript";
const env = {};
for (const file of [".env", ".env.local"])
  for (const m of fs.readFileSync(file, "utf8").matchAll(/^\s*([A-Z_]+)\s*=\s*(.*)$/gm))
    env[m[1]] = m[2].trim().replace(/^['"]|['"]$/g, "");
const admin = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const check = (r) => {
  if (r.error) throw new Error(r.error.message);
  return r.data;
};
const matching = {};
new Function(
  "exports",
  ts.transpileModule(
    fs.readFileSync("supabase/functions/_shared/profile-job-matching.ts", "utf8"),
    { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } },
  ).outputText,
)(matching);
const jobs = check(
  await admin.from("hrwala_jobs").select("id,payload").eq("status", "Open").limit(200),
);
let profile;
for (const row of jobs) {
  const j = row.payload;
  const minimum = matching.requiredExperienceMonths(j.experienceYears);
  if (
    minimum === null ||
    ![j.skills, j.technicalSkills].some((v) => typeof v === "string" && v.trim())
  )
    continue;
  const duration = `${Math.ceil(minimum / 12) + 1} Years`;
  const p = {
    fullName: "Profile Alerts QA",
    professionEntries: JSON.stringify([{ profession: j.jobTitle, experience: duration }]),
    skillEntries: JSON.stringify([
      { skill: j.skills || "", tools: j.technicalSkills || "", practiced: duration },
    ]),
    education: "No formal education",
    academics: "[]",
  };
  if (matching.profileJobMatch(p, j).eligible) {
    profile = p;
    break;
  }
}
assert.ok(profile, "No suitable live job fixture found");
let id;
try {
  const created = check(
    await admin.auth.admin.createUser({
      email: `delivered+profile-alert-${randomBytes(8).toString("hex")}@resend.dev`,
      email_confirm: true,
      password: `Qa9!${randomBytes(24).toString("hex")}`,
      user_metadata: { portal_role: "candidate", full_name: "Profile Alerts QA" },
    }),
  );
  id = created.user.id;
  check(
    await admin
      .from("hrwala_candidate_privacy")
      .upsert({ id, visibility: "applications", show_phone: false }),
  );
  check(await admin.from("hrwala_candidate_profiles").insert({ id, payload: profile }));
  const pref = check(
    await admin.from("hrwala_alert_preferences").select("rule").eq("id", id).single(),
  );
  assert.equal(pref.rule.profileBased, true);
  assert.equal(pref.rule.enabled, true);
  assert.equal(pref.rule.email, true);
  assert.equal(pref.rule.frequency, "Instant");
  let sent;
  for (let i = 0; i < 30; i++) {
    const emails = check(
      await admin
        .from("hrwala_activity_emails")
        .select("id,context,delivery_status,last_error,provider_id")
        .eq("recipient_id", id)
        .eq("kind", "job_match"),
    );
    if (emails.some((e) => e.delivery_status === "failed"))
      throw new Error(
        "Profile alert delivery failed: " + emails.map((e) => e.last_error).join(","),
      );
    sent = emails.find((e) => e.delivery_status === "sent" && e.provider_id);
    if (sent) break;
    if (i === 0 || i === 12)
      console.log("Waiting for the scheduled profile scan and test-inbox delivery...");
    await new Promise((r) => setTimeout(r, 5000));
  }
  assert.ok(sent, "No profile-based email accepted within the test window");
  const matches = JSON.parse(sent.context.jobs);
  assert.ok(matches.length >= 1 && matches.length <= 3);
  const sourceJobs = check(
    await admin
      .from("hrwala_jobs")
      .select("id,payload,status")
      .in(
        "id",
        matches.map((j) => j.id),
      ),
  );
  for (const match of matches) {
    const source = sourceJobs.find((j) => j.id === match.id);
    assert.equal(source.status, "Open");
    assert.equal(matching.profileJobMatch(profile, source.payload).eligible, true);
    assert.ok(!("education" in match));
  }
  const work = check(
    await admin.from("hrwala_profile_match_work").select("revision").eq("user_id", id).single(),
  );
  check(
    await admin
      .from("hrwala_candidate_profiles")
      .update({
        payload: { ...profile, education: "PhD", academics: JSON.stringify([{ degree: "PhD" }]) },
      })
      .eq("id", id),
  );
  const after = check(
    await admin.from("hrwala_profile_match_work").select("revision").eq("user_id", id).single(),
  );
  assert.equal(after.revision, work.revision);
  assert.equal(
    check(
      await admin
        .from("hrwala_activity_emails")
        .select("id")
        .eq("recipient_id", id)
        .eq("kind", "job_match"),
    ).length,
    1,
  );
  check(
    await admin
      .from("hrwala_alert_preferences")
      .update({ rule: { ...pref.rule, enabled: false, email: false } })
      .eq("id", id),
  );
  check(
    await admin
      .from("hrwala_candidate_profiles")
      .update({
        payload: { ...profile, skillEntries: JSON.stringify([{ skill: "Different QA skill" }]) },
      })
      .eq("id", id),
  );
  assert.equal(
    check(await admin.from("hrwala_alert_preferences").select("rule").eq("id", id).single()).rule
      .enabled,
    false,
  );
  console.log(
    `LIVE PASS: new profile auto-enabled alerts; one test email with ${matches.length} verified experience/skill matches was provider-accepted. Education-only edits do not rescan or resend; explicit opt-out preserved.`,
  );
} finally {
  if (id) {
    check(await admin.auth.admin.deleteUser(id));
    console.log(
      "Synthetic test-inbox account and all profile/alert records removed. No real jobs or users changed.",
    );
  }
}
