import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "../work/home-motion-check/node_modules/playwright/index.mjs";
const browser = await chromium.launch({ headless: true, channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const id = "11111111-1111-4111-8111-111111111111";
const summary = {
  id,
  payload: {
    fullName: "PrivateFirst ClearSurname",
    city: "Secret City",
    headline: "Secret Role",
    education: [["Secret Degree", "Secret Field"]],
    experienceYears: "4 years",
    skills: ["Secret Skill"],
  },
  photo_data: "",
  updated_at: "2026-12-23T00:00:00Z",
};
const profile = {
  id,
  photo_data: "/private-portrait-secret.png",
  updated_at: summary.updated_at,
  payload: {
    fullName: "PrivateFirst ClearSurname",
    profileComplete: "true",
    email: "secret-person@example.test",
    contact: "03001234567",
    city: "Secret City",
    country: "Secret Country",
    address2: "Secret Address",
    gender: "Secret Gender",
    cnic: "3520212345671",
    dob: "1990-01-02",
    academics: [["Secret Degree", "Secret Field", "Secret Institution", "2020"]],
    certifications: [["Secret Certificate", "Secret Course", "Secret Issuer", "2021"]],
    professionEntries: [["Secret Role", "Secret Sector", "4 years"]],
    experiences: [
      [
        "Secret Designation",
        "Secret Employer",
        "Secret Workplace",
        "2020-01",
        "2024-01",
        "4 Years",
        "Secret responsibility",
      ],
    ],
    skillEntries: [["Secret Skill", "Secret Tool", "Secret Level", "4 Years", "Secret Company"]],
    expertiseEntries: [["Secret Expertise", "Secret Description"]],
    cvSections: JSON.stringify([
      {
        id: "cv",
        title: "Executive Profile",
        fields: [
          { id: "summary", label: "Details", value: "Secret executive biography", multiline: true },
        ],
      },
    ]),
  },
};
let secretPhotoRequests = 0;
page.on("request", (r) => {
  if (r.url().includes("private-portrait-secret.png")) secretPhotoRequests++;
});
await page.route("https://*.supabase.co/**", (route) => {
  const url = route.request().url();
  if (url.includes("hrwala_public_candidate_cards")) {
    const args = route.request().postDataJSON();
    return route.fulfill({ json: args.p_offset ? [] : [summary] });
  }
  if (url.includes("/rpc/hrwala_candidate_profile")) return route.fulfill({ json: [profile] });
  if (url.includes("hrwala_jobs")) return route.fulfill({ json: [] });
  return route.fulfill({ json: [] });
});
async function checkMasked(expectedName = "ClearSurname") {
  const dialog = page.getByRole("dialog");
  await dialog.locator(".candidate-profile-private h1").waitFor();
  assert.equal(await dialog.locator("h1").textContent(), expectedName);
  const html = await dialog.innerHTML();
  for (const secret of [
    "PrivateFirst",
    "secret-person@example.test",
    "03001234567",
    "Secret City",
    "Secret Country",
    "Secret Address",
    "3520212345671",
    "Secret Degree",
    "Secret Institution",
    "Secret Certificate",
    "Secret Role",
    "Secret Employer",
    "Secret Skill",
    "Secret Expertise",
    "Secret executive biography",
  ])
    assert.ok(!html.includes(secret), "No real value in masked DOM: " + secret);
  for (const heading of [
    "Executive Profile",
    "Skill Set",
    "Professional Experience",
    "Academics",
    "Certifications",
    "Personal Details",
  ])
    assert.ok((await dialog.textContent()).includes(heading), "Heading retained: " + heading);
  for (const label of ["Contact:", "Email:", "Address 1:", "Address 2:"])
    assert.ok((await dialog.textContent()).includes(label), "Contact heading retained: " + label);
  assert.equal(await dialog.locator("a[href],video,iframe").count(), 0);
  assert.equal(await dialog.getByRole("button", { name: "Download profile" }).count(), 0);
  assert.match(
    await dialog
      .locator(".candidate-private-value")
      .first()
      .evaluate((n) => getComputedStyle(n).filter),
    /blur\(4px\)/,
  );
  assert.equal(
    await dialog
      .locator("h2")
      .first()
      .evaluate((n) => getComputedStyle(n).filter),
    "none",
  );
  assert.equal(
    await dialog.locator(".candidate-profile-personal dt .candidate-private-value").count(),
    0,
    "Personal field headings remain clear",
  );
  assert.ok(
    (await dialog.locator(".candidate-profile-personal dt").allTextContents()).includes("Gender"),
  );
  assert.equal(
    await dialog.locator(".candidate-visible-profile-photo").getAttribute("src"),
    "/private-portrait-secret.png",
    "Original portrait remains visible",
  );
  assert.equal(
    await dialog
      .locator(".candidate-visible-profile-photo")
      .evaluate((node) => getComputedStyle(node).filter),
    "none",
    "Portrait must not be blurred",
  );
  assert.ok(secretPhotoRequests > 0, "The real portrait is loaded");
}
try {
  await page.goto("http://127.0.0.1:8445", { waitUntil: "domcontentloaded", timeout: 90000 });
  await page
    .locator(
      '[aria-label="Featured Candidates"] .jp-card-flip-face[aria-hidden=false] .employee-card',
    )
    .click();
  await checkMasked();
  await mkdir("work/home-motion-check/artifacts", { recursive: true });
  await page.screenshot({ path: "work/home-motion-check/artifacts/masked-profile.png" });
  await page.getByRole("button", { name: "Close employee profile" }).click();
  await page.goto("http://127.0.0.1:8445/candidates?featured=1", {
    waitUntil: "domcontentloaded",
    timeout: 90000,
  });
  await page.locator(".employee-card").first().click();
  await checkMasked();
  await page.getByRole("button", { name: "Close employee profile" }).click();
  summary.payload.fullName = "Prince";
  profile.payload.fullName = "Prince";
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.locator(".employee-card").first().click();
  await checkMasked("Prince");
  await page.getByRole("button", { name: "Close employee profile" }).click();
  summary.payload.fullName = "PrivateFirst ClearSurname";
  profile.payload.fullName = "PrivateFirst ClearSurname";
  await page.goto("http://127.0.0.1:8445/candidates", {
    waitUntil: "domcontentloaded",
    timeout: 90000,
  });
  await page.locator(".employee-card").first().click();
  await page
    .getByRole("dialog")
    .locator("h1")
    .filter({ hasText: "PrivateFirst ClearSurname" })
    .waitFor();
  assert.equal(
    await page.getByRole("dialog").locator(".candidate-profile-private").count(),
    0,
    "Normal directory keeps its existing profile renderer",
  );
  assert.deepEqual(errors, []);
  console.log(
    "Featured privacy passed: surname/single name and portrait clear, headings retained, all remaining supplied values removed, blur applied and no download/contact links; home and featured directory protected, normal directory unchanged.",
  );
} finally {
  await browser.close();
}
