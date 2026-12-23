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

await page.waitForTimeout(300);
assert.equal(await page.locator(".jp-panel-flip").count(), 0, "Whole panels must never flip");
assert.equal(
  await page
    .locator(".jp-card-flip h2, .jp-card-flip .jp-tabs, .jp-card-flip .jp-employers-dots")
    .count(),
  0,
  "Headings and controls stay outside flips",
);
assert.ok((await page.locator(".jp-card-flip").count()) >= 30, "Individual cards need flip faces");
assert.equal(
  await page.locator('.jp-card-flip-face[aria-hidden="true"] [id]').count(),
  0,
  "Inactive faces cannot duplicate IDs",
);
const colors = await page
  .locator('.jp-browse-options > .jp-card-flip .jp-card-flip-face[aria-hidden="false"] a')
  .evaluateAll((nodes) => [...new Set(nodes.map((n) => getComputedStyle(n).backgroundColor))]);
assert.equal(colors.length, 6, "Browse cards keep all six colors");
const samples = [];
for (let i = 0; i < 160; i++) {
  samples.push(
    await page.evaluate(() => {
      const box = (s) => {
        const e = document.querySelector(s);
        const b = e?.getBoundingClientRect();
        return b ? { height: b.height, top: b.top + scrollY } : null;
      };
      const first = (selector) =>
        document
          .querySelector(selector + ' .jp-card-flip-face[aria-hidden="false"] .public-job-card')
          ?.getAttribute("data-job-id");
      return {
        time: performance.now(),
        hero: box(".jp-hero"),
        main: box("#jp-top-jobs"),
        lower: box(".jp-home-candidate-panels"),
        footer: box(".jp-footer"),
        top: first("#jp-top-jobs"),
        featured: first("#jp-featured-jobs"),
        women: first('[aria-label="Women Empowerment"]'),
        internship: first('[aria-label="Internship Opportunities"]'),
        candidates: document.querySelector(
          '[aria-label="Featured Candidates"] .jp-card-flip-face[aria-hidden="false"] h3',
        )?.textContent,
        tab: document.querySelector('.jp-tabs [aria-selected="true"]')?.textContent,
        company: document
          .querySelector('.jp-employers .jp-card-flip-face[aria-hidden="false"] img')
          ?.getAttribute("src"),
        headingTransform: getComputedStyle(document.querySelector("#jp-browse-title")).transform,
        flipped: document.querySelectorAll(".jp-card-flip-inner.is-flipped").length,
      };
    }),
  );
  await page.waitForTimeout(100);
}
for (const name of ["hero", "main", "lower", "footer"]) {
  for (const field of ["height", "top"]) {
    const values = samples.map((s) => s[name][field]);
    assert.ok(
      Math.max(...values) - Math.min(...values) < 2,
      name + " " + field + " must remain stable",
    );
  }
}
assert.ok(
  samples.every((s) => s.headingTransform === "none"),
  "Headings cannot rotate",
);
assert.ok(
  samples.some((s) => s.flipped > 0),
  "Card reverse faces should appear",
);
assert.equal(new Set(samples.map((s) => s.tab)).size, 4, "All four browse tabs cycle");
assert.ok(new Set(samples.map((s) => s.company)).size > 1, "Company logo cards cycle");
const changes = (key) =>
  samples.filter((s, i) => i > 0 && s[key] !== samples[i - 1][key]).map((s) => s.time);
for (const [a, b] of [
  ["top", "women"],
  ["featured", "internship"],
]) {
  const events = changes(a);
  assert.ok(events.length > 0, a + " must flip");
  for (const time of events)
    assert.ok(
      changes(b).some((t) => Math.abs(t - time) < 200),
      a + " and " + b + " must flip together",
    );
}
const top = changes("top")[0];
const featured = changes("featured").find((t) => t > top + 1000);
const candidatesAt = changes("candidates").find((t) => t > featured + 1000);
assert.ok(featured - top > 1750 && featured - top < 2250, "Featured follows Top by two seconds");
assert.ok(
  candidatesAt - featured > 1750 && candidatesAt - featured < 2250,
  "Candidates follow Featured by two seconds",
);
await mkdir("work/home-motion-check/artifacts", { recursive: true });
await writeFile("work/home-motion-check/artifacts/card-sequence.json", JSON.stringify(samples));
await page.locator("#jp-top-jobs").hover();
const beforePause = await page
  .locator('#jp-top-jobs .jp-card-flip-face[aria-hidden="false"] .public-job-card')
  .first()
  .getAttribute("data-job-id");
await page.waitForTimeout(2500);
assert.equal(
  await page
    .locator('#jp-top-jobs .jp-card-flip-face[aria-hidden="false"] .public-job-card')
    .first()
    .getAttribute("data-job-id"),
  beforePause,
  "Hover pauses sequence",
);
await page.screenshot({
  path: "work/home-motion-check/artifacts/card-flips-desktop.png",
  fullPage: true,
});
await page.setViewportSize({ width: 390, height: 844 });
await page.mouse.move(0, 0);
await page.waitForTimeout(1000);
assert.ok(
  await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2),
  "No mobile overflow",
);
assert.deepEqual(errors, [], "No browser errors");
console.log(
  "Card flips passed: static panels/headings, colorful browse cards, logo rotation, synchronized Top/Women and Featured/Internship, two-second group delays, candidate flips, stable layout, hover pause and mobile width.",
);
jobs.splice(2);
await page.setViewportSize({ width: 1440, height: 900 });
await page.mouse.move(0, 0);
await page.reload({ waitUntil: "domcontentloaded" });
await page.waitForFunction(
  () =>
    document.querySelector("#jp-top-jobs .jp-card-flip-inner.is-flipped") &&
    document.querySelector('[aria-label="Women Empowerment"] .jp-card-flip-inner.is-flipped'),
  { timeout: 10000 },
);
assert.equal(
  await page
    .locator('[aria-label="Women Empowerment"] > .jp-home-candidate-list > .jp-card-flip')
    .count(),
  1,
  "A small pool keeps one real card while flipping",
);
console.log(
  "Small-pool flipping passed: real job count preserved and Top/Women still flip together.",
);
await browser.close();
