import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
const { chromium } = await import(
  pathToFileURL(path.join(os.tmpdir(), "hrwala-browser-check/node_modules/playwright/index.mjs"))
    .href
);
const browser = await chromium.launch({ headless: true, channel: "chrome" });
const base = process.env.UI_BASE_URL || "http://127.0.0.1:8443";
const candidateId = "11111111-1111-4111-8111-111111111111";
const employerId = "22222222-2222-4222-8222-222222222222";
const candidate = {
  fullName: "Test Candidate",
  email: "testcandidate@gmail.com",
  contact: "03001234567",
  city: "Lahore",
  address2: "Islamabad",
  gender: "Female",
  dob: "1994-04-09",
  cnic: "3520212345671",
  profileComplete: "true",
  academics: JSON.stringify([
    {
      degree: "MBA",
      fieldOfStudy: "Human Resources",
      institution: "University of the Punjab",
      completionYear: "2018",
    },
  ]),
  experiences: JSON.stringify([
    {
      designation: "HR Manager",
      organization: "Test Company",
      city: "Lahore",
      from: "2021-01",
      to: "Present",
    },
  ]),
  professionEntries: JSON.stringify([
    { profession: "HR Manager", sector: "Human Resources", experience: "5 Years" },
  ]),
  expertiseEntries: JSON.stringify([
    {
      responsibility:
        "<h3>People strategy</h3><ul><li>Lead recruitment and development.</li><li>Improve employee experiences.</li></ul>",
      details: "",
    },
  ]),
  skillEntries: JSON.stringify([
    { skill: "Recruitment", tools: "HRIS", level: "Expert", practiced: "5 Years" },
  ]),
};
const company = {
  companyName: "Test Company",
  email: "hiring@hrwala.net",
  contact: "03001234567",
  city: "Lahore",
  sector: "Human Resources",
  profileComplete: "true",
};
const record = {
  id: "test-job",
  jobTitle: "HR Manager",
  companyName: "Test Company",
  country: "Pakistan",
  location: "Lahore",
  industry: "Human Resources",
  salaryRange: "PKR 100,000 – 150,000 / month",
  experienceYears: "5 Years",
  education: "MBA",
  benefits: "Health insurance, Paid leave",
  jobLevel: "Manager",
  certification: "",
  skills: "Recruitment, Payroll",
  technicalSkills: "HRIS",
  jobType: "Full-time",
  reportingTo: "Director",
  vacancies: "2",
  ageRange: "",
  licenseRegistration: "",
  timeline: "2027-12-31",
  roleSpecs: "Manage recruitment, employee relations and HR operations. ".repeat(14),
  postedAt: "2026-12-10T10:00:00Z",
  status: "Open",
};
const profile = {
  draft: candidate,
  photoUrl: "",
  academics: [["MBA", "Human Resources", "University of the Punjab", "2018"]],
  experiences: [["HR Manager", "Test Company", "Lahore", "Jan 2021", "Present", "5 Years"]],
  expertise: [["<h3>People strategy</h3><p>Lead recruitment.</p>", ""]],
  certifications: [],
  professions: [["HR Manager", "Human Resources", "5 Years"]],
  skills: [["Recruitment", "HRIS", "Expert", "5 Years"]],
  sector: "Human Resources",
  experienceYears: 5,
  educationLevel: "MBA",
  license: "",
};
const application = {
  id: "test-application",
  jobId: record.id,
  jobTitle: record.jobTitle,
  companyName: record.companyName,
  jobCategory: record.industry,
  jobLocation: record.location,
  candidateName: candidate.fullName,
  candidateEmail: candidate.email,
  candidateCity: candidate.city,
  candidateHeadline: "HR Manager",
  candidateSource: "self",
  status: "Applied",
  submissionKind: "profile",
  profile,
  appliedDate: "10 Dec 2026",
  remote: true,
};
const errors = [];
const alertWrites = [];
const preferenceWrites = [];
async function open(role, path) {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    acceptDownloads: true,
  });
  const user = {
    id: role === "candidate" ? candidateId : employerId,
    email: role === "candidate" ? candidate.email : company.email,
    email_confirmed_at: "2026-12-01T00:00:00Z",
    aud: "authenticated",
    role: "authenticated",
    user_metadata: {
      portal_role: role,
      full_name: role === "candidate" ? candidate.fullName : company.companyName,
    },
  };
  await context.addInitScript(
    ({ user, candidate, company }) => {
      const token = [
        btoa(JSON.stringify({ alg: "HS256", typ: "JWT" })),
        btoa(
          JSON.stringify({
            sub: user.id,
            exp: Math.floor(Date.now() / 1000) + 3600,
            role: "authenticated",
          }),
        ),
        "test",
      ].join(".");
      localStorage.setItem(
        "sb-tuoefnaaroqhguyuwson-auth-token",
        JSON.stringify({
          access_token: token,
          refresh_token: "test",
          expires_at: Math.floor(Date.now() / 1000) + 3600,
          expires_in: 3600,
          token_type: "bearer",
          user,
        }),
      );
      localStorage.setItem("hrwala-portal-role", user.user_metadata.portal_role);

      localStorage.setItem("hrwala-employer-jobs", "[]");
      localStorage.setItem("hrwala-sidebar-collapsed", "false");
    },
    { user, candidate, company },
  );
  await context.route("https://*.supabase.co/**", async (route) => {
    const url = new URL(route.request().url());
    const table = url.pathname.split("/").at(-1);
    let data = [];
    if (url.pathname.includes("/auth/v1/user")) data = user;
    else if (table === "hrwala_jobs")
      data =
        route.request().method() === "PATCH"
          ? { id: record.id }
          : [
              {
                id: record.id,
                employer_id: employerId,
                payload: record,
                status: "Open",
                created_at: record.postedAt,
              },
            ];
    else if (table === "hrwala_job_applications") data = [];
    else if (table === "hrwala_messages")
      data = [
        {
          id: "status-test-message",
          application_id: application.id,
          sender_id: employerId,
          body: "Application update: Shortlisted\n\nHi Test Candidate,\n\nCongratulations! You have been shortlisted for HR Manager at Test Company. Please watch this conversation for the next steps.",
          created_at: record.postedAt,
          application_status: "Shortlisted",
        },
      ];
    else if (table === "hrwala_candidate_profiles") data = { payload: candidate, photo_data: null };
    else if (table === "hrwala_employer_profiles")
      data = url.searchParams.has("id")
        ? { payload: company, logo_data: null }
        : [{ id: employerId, payload: company, logo_data: null }];
    else if (table === "hrwala_employee_directory")
      data = [
        { id: candidateId, payload: candidate, photo_data: null, updated_at: record.postedAt },
      ];
    else if (table === "hrwala_candidate_privacy") data = { visibility: "all", show_phone: false };
    else if (table === "hrwala_notification_preferences") {
      if (route.request().method() !== "GET")
        preferenceWrites.push(JSON.parse(route.request().postData() || "{}"));
      data = { application_updates: false, message_updates: false };
    } else if (table === "hrwala_alert_preferences") {
      if (route.request().method() !== "GET")
        alertWrites.push(JSON.parse(route.request().postData() || "{}"));
      data = { rule: { enabled: true, email: true, profileBased: true, frequency: "Instant" } };
    } else if (url.pathname.includes("/rpc/")) data = null;
    else if (url.pathname.includes("/functions/")) data = { linked: false };
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(data),
    });
  });
  const page = await context.newPage();
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(base + path);
  return { page, context };
}

candidate.skillEntries = JSON.stringify([
  { skill: "Recruitment, Payroll", tools: "HRIS", practiced: "5 Years" },
]);
candidate.academics = "[]";
try {
  const view = await open("candidate", "/dashboard?tab=jobs&view=alerts");
  await view.page.getByRole("tab", { name: /Jobs Alert/ }).waitFor({ timeout: 45000 });
  assert.equal(
    await view.page.getByRole("tab", { name: /Jobs Alert/ }).getAttribute("aria-selected"),
    "true",
  );
  await view.page.locator(".candidate-jobs-alert-settings").click();
  const dialog = view.page.locator(".job-alert-dialog");
  await dialog.waitFor();
  const enabled = dialog.getByLabel("Enable job alerts", { exact: true });
  await enabled.waitFor();
  for (let i = 0; i < 30 && !(await enabled.isChecked()); i++) await view.page.waitForTimeout(100);
  assert.equal(await enabled.isChecked(), true);
  assert.equal(await dialog.getByLabel("Email matching jobs", { exact: true }).isChecked(), true);
  assert.equal(
    await dialog.getByLabel("Match my skills and experience", { exact: true }).isChecked(),
    true,
  );
  assert.match(await dialog.innerText(), /Education is not used/);
  await enabled.uncheck();
  await dialog.getByRole("button", { name: "Save alert", exact: true }).click();
  for (let i = 0; i < 30 && !alertWrites.length; i++) await view.page.waitForTimeout(100);
  assert.equal(alertWrites.at(-1).rule.enabled, false);
  assert.equal(alertWrites.at(-1).rule.profileBased, true);
  assert.equal(alertWrites.at(-1).rule.frequency, "Instant");
  await view.context.close();
  assert.deepEqual(errors, []);
  console.log(
    "Profile alert browser passed: Jobs Alert deep link, automatic email/profile switches, education notice and pause saved without losing Instant preference.",
  );
} finally {
  await browser.close();
}
