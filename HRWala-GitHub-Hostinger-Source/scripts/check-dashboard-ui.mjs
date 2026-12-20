import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");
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
      localStorage.setItem("hrwala-candidate-draft", JSON.stringify(candidate));
      localStorage.setItem("hrwala-employer-draft", JSON.stringify(company));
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
    else if (table === "hrwala_job_applications")
      data = [
        {
          id: application.id,
          job_id: record.id,
          candidate_id: candidateId,
          payload: application,
          status: "Applied",
          kind: "profile",
          created_at: record.postedAt,
        },
      ];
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
    else if (table === "hrwala_alert_preferences")
      data =
        route.request().method() === "GET"
          ? {
              rule: {
                enabled: true,
                keywords: "HR",
                city: "Lahore",
                email: false,
                whatsapp: false,
              },
            }
          : null;
    else if (url.pathname.includes("/rpc/")) data = null;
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

await mkdir(new URL("../test-artifacts/restored-layout/", import.meta.url), { recursive: true });
const shot = (name) =>
  new URL("../test-artifacts/restored-layout/" + name, import.meta.url).pathname.replace(
    /^\/([A-Z]:)/,
    "$1",
  );
try {
  const employer = await open("employer", "/employer-dashboard");
  const page = employer.page;
  await page.locator(".employer-profile-view").waitFor();
  assert.equal(
    await page.locator(".site-theme-toggle,.dashboard-overview,.dashboard-collapse").count(),
    0,
  );
  assert.equal(await page.locator(".listing-ad-rail").count(), 0);
  await page.evaluate(() => {
    localStorage.setItem("hrwala-theme", "dark");
    document.documentElement.dataset.theme = "dark";
  });
  await page.reload();
  await page.locator(".employer-profile-view").waitFor();
  assert.equal(await page.locator("html").getAttribute("data-theme"), null);
  assert.equal(await page.evaluate(() => localStorage.getItem("hrwala-theme")), null);
  await page.setViewportSize({ width: 1917, height: 1000 });
  assert.ok(
    await page.locator(".dashboard-sidebar").evaluate((e) => e.scrollWidth <= e.clientWidth + 1),
  );
  assert.ok(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
  );
  await page.screenshot({ path: shot("employer-dashboard.png") });
  await page
    .getByRole("navigation", { name: "Dashboard navigation" })
    .getByRole("button", { name: "Job Post", exact: true })
    .click();
  await page.locator(".ejp-grid").waitFor();
  assert.equal(await page.locator(".ejp-current-field").count(), 0);
  assert.ok((await page.locator(".ejp-grid input").count()) > 8);
  await page.screenshot({ path: shot("job-post.png") });
  await page.goto(base + "/jobs");
  await page.locator(".public-job-card").first().waitFor();
  assert.equal(await page.locator(".listing-ad-rail,.site-theme-toggle").count(), 0);
  await page.screenshot({ path: shot("jobs.png") });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await page.locator(".public-job-card").first().waitFor();
  assert.equal(await page.locator(".site-theme-toggle").count(), 0);
  await employer.context.close();
  const candidate = await open("candidate", "/dashboard");
  await candidate.page.locator(".candidate-profile-card").waitFor();
  assert.equal(
    await candidate.page
      .locator(".dashboard-overview,.site-theme-toggle,.dashboard-collapse")
      .count(),
    0,
  );
  await candidate.page.screenshot({ path: shot("candidate-profile.png") });
  await candidate.context.close();
  assert.deepEqual(errors, []);
  console.log(
    "Restored layout checks passed: original dashboard/profile entry, no overview/collapse/ads/theme toggle, full job form, legacy dark preference cleared, wide-screen sidebar and page overflow.",
  );
} finally {
  await browser.close();
}
