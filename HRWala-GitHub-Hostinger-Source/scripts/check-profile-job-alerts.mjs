import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";
const compile = (f) =>
  ts.transpileModule(fs.readFileSync(f, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
const matching = {};
new Function("exports", compile("supabase/functions/_shared/profile-job-matching.ts"))(matching);
const profile = {
  professionEntries: JSON.stringify([{ profession: "Graphic Designer", experience: "3 Years" }]),
  skillEntries: JSON.stringify([
    { skill: "Graphic Design", tools: "Adobe Photoshop, Illustrator", practiced: "3 Years" },
  ]),
  academics: "MBA",
  education: "Matric",
};
const job = {
  jobTitle: "Graphic Designer",
  skills: "Photoshop, Adobe Illustrator",
  experienceYears: "3–5 years",
  education: "PhD",
};
assert.equal(matching.profileJobMatch(profile, job).eligible, true);
for (const education of ["", "Matric", "Bachelor degree", "PhD"])
  assert.deepEqual(
    matching.profileJobMatch(
      { ...profile, education, academics: JSON.stringify([{ degree: education }]) },
      { ...job, education },
    ),
    matching.profileJobMatch(profile, job),
  );
assert.equal(
  matching.profileJobMatch(
    {
      ...profile,
      professionEntries: JSON.stringify([{ profession: "Graphic Designer", experience: "1 Year" }]),
      skillEntries: JSON.stringify([
        { skill: "Graphic Design", tools: "Photoshop, Illustrator", practiced: "1 Year" },
      ]),
    },
    job,
  ).eligible,
  false,
);
assert.equal(
  matching.profileJobMatch(profile, { ...job, skills: "Java, SQL", jobTitle: "Java Developer" })
    .eligible,
  false,
);
assert.equal(
  matching.profileJobMatch(
    {
      professionEntries: JSON.stringify([{ profession: "Chef", experience: "10 Years" }]),
      skillEntries: JSON.stringify([{ skill: "Food safety", tools: "Cooking" }]),
    },
    {
      jobTitle: "Hotel Receptionist",
      skills: "Front desk, Reservations",
      experienceYears: "1–2 years",
    },
  ).eligible,
  false,
);
assert.equal(matching.profileJobMatch({}, job).eligible, false);
assert.equal(matching.profileJobMatch({ academics: "MBA", education: "PhD" }, job).eligible, false);
assert.equal(matching.requiredExperienceMonths("1–2 years"), 12);
assert.equal(matching.requiredExperienceMonths("10+ years"), 120);
assert.equal(matching.requiredExperienceMonths("No experience required"), 0);
assert.equal(matching.requiredExperienceMonths("6 months"), 6);
const overlap = {
  experiences: JSON.stringify([
    { designation: "Graphic Designer", from: "2020-01", to: "2022-01" },
    { designation: "Graphic Designer", from: "2021-01", to: "2023-01" },
  ]),
  skillEntries: profile.skillEntries.replaceAll("3 Years", ""),
};
assert.equal(
  matching.profileJobMatch(overlap, { ...job, experienceYears: "4 years" }, new Date("2026-12-29"))
    .experienceMonths,
  36,
);
assert.equal(
  matching.profileJobMatch(overlap, { ...job, experienceYears: "4 years" }).eligible,
  false,
);
assert.equal(
  matching.profileJobMatch(
    {
      experiences: JSON.stringify([{ designation: "Accountant", from: "2000-01", to: "2025-01" }]),
      skillEntries: JSON.stringify([{ skill: "Photoshop, Illustrator" }]),
    },
    job,
  ).eligible,
  false,
);
const generic = {
  professionEntries: JSON.stringify([{ profession: "HR Officer", experience: "5 Years" }]),
  skillEntries: JSON.stringify([{ skill: "Excel, Communication", practiced: "5 Years" }]),
};
assert.equal(
  matching.profileJobMatch(generic, {
    jobTitle: "Mechanical Engineer",
    skills: "Excel, Communication",
    experienceYears: "3 years",
  }).eligible,
  false,
);
const rules = {};
new Function("exports", compile("supabase/functions/_shared/job-matching.ts"))(rules);
let queued = [],
  finished = [],
  ranges = 0;
const db = {
  rpc: async (name, args) =>
    name === "hrwala_claim_profile_matches"
      ? { data: [{ user_id: "candidate", claimed_revision: 2 }] }
      : name === "hrwala_queue_profile_jobs"
        ? (queued.push(args), { data: args.job_matches.length })
        : (finished.push(args), {}),
  from(table) {
    const q = {
      select() {
        return q;
      },
      eq() {
        return q;
      },
      order() {
        return q;
      },
      limit() {
        return q;
      },
      maybeSingle: async () => ({
        data:
          table === "hrwala_candidate_profiles"
            ? { payload: profile }
            : table === "hrwala_alert_preferences"
              ? { rule: { enabled: true, email: true, profileBased: true, frequency: "Instant" } }
              : null,
      }),
      range: async () => {
        ranges++;
        return {
          data: [
            { id: "good", payload: job },
            { id: "applied", payload: job },
            { id: "sent", payload: job },
            { id: "bad", payload: { ...job, experienceYears: "10 years" } },
          ],
        };
      },
      then(resolve) {
        return Promise.resolve({
          data:
            table === "hrwala_job_applications"
              ? [{ job_id: "applied" }]
              : table === "hrwala_alert_deliveries"
                ? [{ job_id: "sent", status: "sent" }]
                : [],
        }).then(resolve);
      },
    };
    return q;
  },
};
const processor = {};
new Function("exports", "require", compile("supabase/functions/_shared/profile-job-alerts.ts"))(
  processor,
  (n) => (n.includes("job-matching.ts") && !n.includes("profile-job") ? rules : matching),
);
const result = await processor.processProfileJobAlerts(db);
assert.equal(result.queuedJobs, 1);
assert.equal(queued[0].job_matches[0].id, "good");
assert.equal(finished[0].success, true);
const template = {};
const branding = {};
new Function("exports", compile("supabase/functions/_shared/email-brand.ts"))(branding);
new Function("exports", "require", compile("supabase/functions/_shared/profile-job-email.ts"))(
  template,
  () => branding,
);
const email = template.profileJobEmail({
  jobs: JSON.stringify([
    {
      id: "job ?&",
      title: "Designer <script>",
      company: "Example",
      matchedSkills: ["Photoshop"],
      requiredMonths: 36,
    },
  ]),
});
assert.ok(email.html.includes("job%20%3F%26"));
assert.ok(!email.html.includes("<script>"));
assert.ok(email.text.includes("Education is not used"));
assert.ok(email.text.includes("Manage or pause"));
console.log(
  "Profile matching passed: education invariance, relevant experience, aliases, overlap prevention, mismatched-role rejection, applied/sent exclusions, private queue handoff and safe email links.",
);
