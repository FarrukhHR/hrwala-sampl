import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "../work/home-motion-check/node_modules/playwright/index.mjs";
const browser = await chromium.launch({ headless: true, channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const jobs = Array.from({ length: 24 }, (_, i) => ({
  id: `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`,
  status: "Open",
  created_at: "2026-12-20T00:00:00Z",
  updated_at: "2026-12-20T00:00:00Z",
  payload: {
    jobTitle: i % 2 ? "Female Internship Opportunity" : "Assistant Manager Business Development",
    companyName: "Company " + i,
    location: "Islamabad",
    country: "Pakistan",
    jobType: "Full-time",
    salaryRange: "PKR 50,000 - 70,000 / month",
    timeline: "2027-12-31",
    industry: "Services",
    roleSpecs: "Professional role",
    featured: i % 2 === 1,
  },
}));
const candidates = Array.from({ length: 14 }, (_, i) => ({
  id: `11111111-1111-4111-8111-${String(i).padStart(12, "0")}`,
  payload: {
    fullName: "Candidate " + i,
    city: "Lahore",
    headline: i % 2 ? "Hospitality Manager" : "Manager Operations",
    education: [["MBA", "Management"]],
    experienceYears: "3 Years",
    skills: ["Leadership", "Operations"],
  },
  photo_data: "",
  updated_at: "2026-12-20T00:00:00Z",
}));
await page.route("https://*.supabase.co/**", async (route) => {
  const u = route.request().url();
  if (u.includes("/hrwala_jobs")) return route.fulfill({ json: jobs });
  if (u.includes("/rpc/hrwala_public_candidate_cards")) {
    const b = route.request().postDataJSON();
    return route.fulfill({ json: candidates.slice(b.p_offset, b.p_offset + b.p_limit) });
  }
  return route.fulfill({ json: [] });
});
await page.goto(process.env.UI_BASE_URL || "http://127.0.0.1:8445", {
  waitUntil: "domcontentloaded",
  timeout: 90000,
});
await page.locator(".jp-home-candidate-list .employee-card").first().waitFor({ timeout: 60000 });
await page.evaluate(() => document.fonts.ready);
assert.ok(
  (await page.locator(".jp-hero").boundingBox()).height < 540,
  "Hero must use the compact CSS scale",
);
const inactive = page.locator('.jp-panel-flip-face[aria-hidden="true"]');
assert.equal(await inactive.count(), 2, "Each panel needs a back face");
assert.equal(
  await inactive.locator("[id]").count(),
  0,
  "Inactive faces cannot duplicate control IDs",
);
assert.equal(
  await page.locator(".jp-panel-flip-face[inert]").count(),
  2,
  "Only visible faces may receive focus",
);
const samples = [];
for (let i = 0; i < 190; i++) {
  samples.push(
    await page.evaluate(() => {
      const b = (s) => {
        const e = document.querySelector(s);
        return e
          ? {
              height: e.getBoundingClientRect().height,
              top: e.getBoundingClientRect().top + scrollY,
            }
          : null;
      };
      return {
        hero: b(".jp-hero"),
        main: b("#jp-top-jobs"),
        lower: b(".jp-home-candidate-panels"),
        footer: b(".jp-footer"),
        tab: document.querySelector(
          '.jp-browse-categories .jp-panel-flip-face[aria-hidden=false] .jp-tabs [aria-selected="true"]',
        )?.textContent,
        company: document.querySelector(
          ".jp-employers .jp-panel-flip-face[aria-hidden=false] .jp-employer-set.is-active",
        )?.className,
        job: document.querySelector("#jp-top-jobs .public-job-card")?.getAttribute("data-job-id"),
        candidate: document.querySelector(".employee-card-person h3")?.textContent,
        phase: document.querySelector("#jp-top-jobs .jp-job-grid")?.className,
      };
    }),
  );
  await page.waitForTimeout(100);
}
for (const section of ["hero", "main", "lower", "footer"]) {
  const hs = samples.map((x) => x[section]?.height).filter(Number.isFinite);
  const tops = samples.map((x) => x[section]?.top).filter(Number.isFinite);
  assert.ok(
    Math.max(...hs) - Math.min(...hs) < 2,
    section + " height changed: " + Math.min(...hs) + " to " + Math.max(...hs),
  );
  assert.ok(
    Math.max(...tops) - Math.min(...tops) < 2,
    section + " moved: " + Math.min(...tops) + " to " + Math.max(...tops),
  );
}
assert.equal(new Set(samples.map((x) => x.tab)).size, 4, "All browse tabs should cycle");
assert.ok(new Set(samples.map((x) => x.company)).size > 1, "Company sets should cycle");
assert.ok(new Set(samples.map((x) => x.job)).size > 1, "Job batches should cycle");
assert.ok(new Set(samples.map((x) => x.candidate)).size > 1, "Candidates should cycle");
assert.ok(
  samples.some((x) => x.phase.includes("is-fading-out")),
  "Fade-out phase missing",
);
const paused = await page
  .locator(
    '.jp-browse-categories .jp-panel-flip-face[aria-hidden=false] .jp-tabs [aria-selected="true"]',
  )
  .textContent();
await page.locator(".jp-browse-categories").hover();
await page.waitForTimeout(4300);
assert.equal(
  await page
    .locator(
      '.jp-browse-categories .jp-panel-flip-face[aria-hidden=false] .jp-tabs [aria-selected="true"]',
    )
    .textContent(),
  paused,
  "Hover must pause browse rotation",
);
assert.deepEqual(errors, [], "Browser errors");
await mkdir("work/home-motion-check/artifacts", { recursive: true });
await writeFile("work/home-motion-check/artifacts/samples.json", JSON.stringify(samples));
await page.screenshot({ path: "work/home-motion-check/artifacts/desktop.png", fullPage: true });
await page.setViewportSize({ width: 390, height: 844 });
await page.mouse.move(0, 0);
await page.waitForTimeout(1200);
assert.ok(
  await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2),
  "Mobile horizontal overflow",
);
await page.screenshot({ path: "work/home-motion-check/artifacts/mobile.png", fullPage: true });
console.log(
  "Flip browser passed: front/back faces, inactive-face accessibility, all four tabs, company/job/candidate rotation, stable section heights/positions, hover pause, mobile width and no page errors.",
);
await browser.close();
