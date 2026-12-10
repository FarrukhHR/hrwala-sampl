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
    else if(table === "hrwala_messages") data=[{id:"status-test-message",application_id:application.id,sender_id:employerId,body:"Application update: Shortlisted\n\nHi Test Candidate,\n\nCongratulations! You have been shortlisted for HR Manager at Test Company. Please watch this conversation for the next steps.",created_at:record.postedAt,application_status:"Shortlisted"}];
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
await mkdir(new URL("../test-artifacts/dashboard/", import.meta.url), { recursive: true });
try {
  const { page, context } = await open("candidate", "/dashboard");
  await page.getByRole("heading", { name: "Your dashboard", exact: true }).waitFor();
  await page.screenshot({
    path: new URL("../test-artifacts/dashboard/overview.png", import.meta.url).pathname.replace(
      /^\/([A-Z]:)/,
      "$1",
    ),
  });
  await page
    .getByRole("navigation", { name: "Dashboard navigation" })
    .getByRole("button", { name: "Profile", exact: true })
    .click();
  await page.getByRole("heading", { name: candidate.fullName, exact: true }).waitFor();
  await page.getByRole("button",{name:"Switch to dark mode"}).click();
  assert.equal(await page.locator("html").getAttribute("data-theme"),"dark");
  assert.equal(await page.getByRole("button",{name:"Switch to light mode"}).getAttribute("aria-pressed"),"true");
  await page.waitForFunction(()=>getComputedStyle(document.querySelector(".theme-sun-rays")).opacity==="0");
  await page.screenshot({path:new URL("../test-artifacts/dashboard/profile-dark.png",import.meta.url).pathname.replace(/^\/([A-Z]:)/,"$1")});
  await page.reload();await page.getByRole("heading",{name:candidate.fullName,exact:true}).waitFor();assert.equal(await page.locator("html").getAttribute("data-theme"),"dark");
  await page.getByRole("button",{name:"Switch to light mode"}).click();
  assert.equal(
    await page
      .locator(".candidate-profile-identity")
      .evaluate((e) => getComputedStyle(e).borderBottomWidth),
    "0px",
  );
  assert.equal(
    await page
      .locator(".candidate-profile-personal h2")
      .evaluate((e) => getComputedStyle(e).borderBottomWidth),
    "0px",
  );
  await page.screenshot({
    path: new URL("../test-artifacts/dashboard/profile.png", import.meta.url).pathname.replace(
      /^\/([A-Z]:)/,
      "$1",
    ),
  });
  const headerY = await page
    .locator(".dashboard-shared-header")
    .evaluate((e) => e.getBoundingClientRect().y);
  await page.locator(".dashboard-content-transition").evaluate((e) => {
    e.scrollTop = 500;
  });
  assert.equal(
    await page.locator(".dashboard-shared-header").evaluate((e) => e.getBoundingClientRect().y),
    headerY,
  );
  await page.getByRole("button", { name: "Collapse menu", exact: true }).click();
  assert.ok(
    await page
      .locator(".candidate-dashboard")
      .evaluate((e) => e.classList.contains("is-sidebar-collapsed")),
  );
  await page.getByRole("button", { name: "Expand menu", exact: true }).click();
  await page
    .getByRole("navigation", { name: "Dashboard navigation" })
    .getByRole("button", { name: "Jobs", exact: true })
    .click();
  await page.getByRole("button", { name: "View job", exact: true }).first().click();
  await page.getByRole("dialog", { name: "HR Manager", exact: true }).waitFor();
  assert.equal(
    await page.locator(".job-preview-content").evaluate((e) => getComputedStyle(e).zoom),
    "1",
  );
  await page.keyboard.press("Escape");
  await page.getByRole("tab", { name: "Jobs Alert", exact: true }).click();
  await page.getByRole("button", { name: "Clear alert for HR Manager" }).click();
  await page.locator(".candidate-job-row.is-alert").waitFor({ state: "detached" });
  await page.getByRole("button", { name: "Set alert" }).click();
  await page.getByRole("dialog", { name: "Set job alert" }).waitFor();
  await page.keyboard.press("Escape");
  await page.getByRole("navigation",{name:"Dashboard navigation"}).getByRole("button",{name:"Messages",exact:true}).click();
  await page.locator(".candidate-message-bubble.is-status-update").waitFor();
  assert.match(await page.locator(".candidate-status-message-label").innerText(),/Shortlisted/);
  await page.screenshot({path:new URL("../test-artifacts/dashboard/status-message.png",import.meta.url).pathname.replace(/^\/([A-Z]:)/,"$1")});
  await page.getByRole("button",{name:"Switch to dark mode"}).click();
  await page.waitForFunction(()=>getComputedStyle(document.querySelector(".theme-sun-rays")).opacity==="0");
  await page.screenshot({path:new URL("../test-artifacts/dashboard/status-message-dark.png",import.meta.url).pathname.replace(/^\/([A-Z]:)/,"$1")});
  await context.close();
  const employer = await open("employer", "/employer-dashboard?tab=jobs");
  const ep = employer.page;
  await ep.getByRole("button", { name: "Edit job", exact: true }).click();
  await ep.getByRole("heading", { name: "Edit job", exact: true }).waitFor();
  assert.equal(await ep.locator("input[name=jobTitle]").inputValue(), record.jobTitle);
  await ep
    .getByRole("navigation", { name: "Dashboard navigation" })
    .getByRole("button", { name: /^Candidates/ })
    .click();
  assert.equal(await ep.getByRole("checkbox", { name: /Select Test Candidate/ }).count(), 0);
  await ep.getByRole("checkbox", { name: "Select multiple", exact: true }).check();
  await ep.getByRole("checkbox", { name: /Select Test Candidate/ }).waitFor();
  await ep.getByRole("checkbox", { name: "Select multiple", exact: true }).uncheck();
  const download = ep.waitForEvent("download");
  await ep.getByRole("button", { name: "Download profile", exact: true }).click();
  const file = await download;
  assert.match(file.suggestedFilename(), /Profile\.pdf$/);
  const { readFile } = await import("node:fs/promises");
  const pdf = await readFile(await file.path());
  assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
  assert.ok(pdf.length > 2000);
  await ep.getByRole("checkbox", { name: "Select multiple", exact: true }).check();
  await ep.getByRole("checkbox", { name: /Select Test Candidate/ }).check();
  const zipEvent = ep.waitForEvent("download");
  await ep.getByRole("button", { name: "Download", exact: true }).click();
  const zipped = await zipEvent;
  assert.match(zipped.suggestedFilename(), /\.zip$/);
  const zip = await readFile(await zipped.path());
  assert.equal(zip.subarray(0, 2).toString(), "PK");
  await ep
    .getByRole("navigation", { name: "Dashboard navigation" })
    .getByRole("button", { name: "Jobs", exact: true })
    .click();
  await ep.getByRole("button", { name: "Post a job", exact: true }).first().click();
  await ep.getByRole("heading", { name: "What role are you hiring for?" }).waitFor();
  assert.equal(await ep.locator("input[name=skills]").count(), 0);
  await ep.locator("input[name=jobTitle]").fill("experiance");
    await ep.locator("input[name=jobTitle]").press("Space");
    assert.equal(await ep.locator("input[name=jobTitle]").inputValue(),"experience ");
    await ep.locator("input[name=jobTitle]").fill("Operations Manager");
  await ep.getByRole("button", { name: "Add detail" }).click();
  await ep.getByRole("heading", { name: "How much experience is needed?" }).waitFor();
  await ep.getByRole("button", { name: "Clone", exact: true }).click();
  await ep.getByRole("dialog", { name: "Clone a posted job" }).waitFor();
  await ep.locator(".clone-job-option").first().click();
  assert.equal(await ep.locator("input[name=jobTitle]").inputValue(), record.jobTitle);
  assert.equal(await ep.locator("input[name=skills]").inputValue(), record.skills);
  await ep.screenshot({
    path: new URL("../test-artifacts/dashboard/job-post.png", import.meta.url).pathname.replace(
      /^\/([A-Z]:)/,
      "$1",
    ),
  });
  await ep.goto(base + "/candidates");
  await ep.getByRole("heading", { name: "All Candidates", exact: true }).waitFor();
  await ep.getByRole("button", { name: "View Test Candidate profile" }).click();
  await ep.getByRole("dialog").waitFor();
  assert.equal(await ep.locator(".employee-profile-modal .candidate-profile-resume").count(), 1);
  await ep.keyboard.press("Escape");
  await ep.goto(base + "/jobs");
  await ep.locator(".all-jobs-grid .public-job-card").waitFor();
  assert.equal(
    await ep
      .locator(".all-jobs-grid")
      .evaluate((e) => getComputedStyle(e).gridTemplateColumns.split(" ").length),
    1,
  );
  await ep.screenshot({
    path: new URL("../test-artifacts/dashboard/jobs.png", import.meta.url).pathname.replace(
      /^\/([A-Z]:)/,
      "$1",
    ),
  });
  await ep.goto(base + "/");
  await ep.locator("#jp-top-jobs .jp-job-grid").waitFor();
  assert.equal(
    await ep
      .locator("#jp-top-jobs .jp-job-grid")
      .evaluate((e) => getComputedStyle(e).gridTemplateColumns.split(" ").length),
    5,
  );
  await ep.goto(base + "/jobs");
  await ep.setViewportSize({ width: 390, height: 844 });
  await ep.reload();
  await ep.locator(".all-jobs-grid .public-job-card").waitFor();
  assert.ok(await ep.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  await ep.screenshot({
    path: new URL("../test-artifacts/dashboard/jobs-mobile.png", import.meta.url).pathname.replace(
      /^\/([A-Z]:)/,
      "$1",
    ),
  });
  await ep.goto(base + "/employer-dashboard");
  await ep.getByRole("heading", { name: "Your dashboard", exact: true }).waitFor();
  assert.ok(await ep.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  await ep.getByRole("button",{name:"Switch to dark mode"}).click();
  await ep.waitForFunction(()=>getComputedStyle(document.querySelector(".theme-sun-rays")).opacity==="0");
  const toggleBox=await ep.locator(".site-theme-toggle").boundingBox(), avatarBox=await ep.locator(".site-header-avatar").boundingBox();assert.ok(toggleBox.x+toggleBox.width<=avatarBox.x);
  await ep.screenshot({path:new URL("../test-artifacts/dashboard/theme-mobile.png",import.meta.url).pathname.replace(/^\/([A-Z]:)/,"$1")});
  await employer.context.close();
  assert.deepEqual(errors, []);
  console.log(
    "Dashboard browser checks passed: fixed frame, collapse, profile, job modal scale, alert dismissal/settings, edit, opt-in selection, actual PDF download, shared candidate preview, listing columns and mobile overflow.",
  );
} catch (error) {
  for (const context of browser.contexts())
    for (const page of context.pages()) {
      console.error("Failure URL:", page.url());
      console.error("Page errors:", errors);
      console.error((await page.locator("body").innerText()).slice(0, 1500));
      await page
        .screenshot({
          path: new URL(
            "../test-artifacts/dashboard/failure.png",
            import.meta.url,
          ).pathname.replace(/^\/([A-Z]:)/, "$1"),
        })
        .catch(() => {});
    }
  throw error;
} finally {
  await browser.close();
}
