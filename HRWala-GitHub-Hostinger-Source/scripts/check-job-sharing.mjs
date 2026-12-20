import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import { renderJobShareSvg, renderJobShareCard } from "./job-share-card.mjs";
const job = {
  id: "share-test",
  jobTitle: "Repair & Maintenance Engineer",
  companyName: "Four Points by Sheraton (Marriott International)",
  location: "Lahore",
  country: "Pakistan",
  jobType: "Full-time",
  workMode: "On-site",
  salaryRange: "PKR 90,000 – 110,000 / month",
};
const svg = renderJobShareSvg(job);
for (const text of [
  "Repair &amp; Maintenance Engineer",
  "Four Points by Sheraton",
  "90,000",
  "Lahore",
  "Full-time",
])
  assert.ok(svg.includes(text), text);
assert.ok(
  !renderJobShareSvg({ ...job, jobTitle: "<script>alert(1)</script>" }).includes("<script>"),
);
const png = renderJobShareCard(job);
assert.equal(png.subarray(1, 4).toString(), "PNG");
assert.equal(png.readUInt32BE(16), 1200);
assert.equal(png.readUInt32BE(20), 630);
const api = {};
const source = ts.transpileModule(readFileSync("src/job-portal/job-sharing.ts", "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
vm.runInNewContext(source, {
  exports: api,
  encodeURIComponent,
  require: () => ({ jobPath: (input) => `/jobs/${input.jobTitle}--${input.id}` }),
});
assert.equal(
  api.jobSharePath({
    id: job.id,
    title: job.jobTitle,
    company: job.companyName,
    city: job.location,
  }),
  `/jobs/${job.jobTitle}--share-test?share=hrwala-logo-v2`,
);
assert.equal(
  api.jobSharePath({
    id: job.id,
    title: "Display title",
    company: "Display company",
    city: "Pakistan ? Lahore",
    record: job,
  }),
  `/jobs/${job.jobTitle}--share-test?share=hrwala-logo-v2`,
);
assert.equal(api.jobShareImagePath(job.id), "/job-share-logo.png");
mkdirSync("test-artifacts", { recursive: true });
writeFileSync("test-artifacts/job-share-preview.png", png);
console.log(
  "PASS: job-specific title/company/salary/location, safe text, 1200x630 PNG and unique share URL.",
);

if (process.argv.includes("--built")) {
  const pages = readdirSync("dist/jobs").filter(
    (file) => file.includes("--") && file.endsWith(".html"),
  );
  assert.ok(pages.length > 0, "Build must include job-specific pages");
  const rules = readFileSync("dist/.htaccess", "utf8");
  const logo = readFileSync("public/job-share-logo.png");
  assert.deepEqual(
    readFileSync("dist/job-share-logo.png"),
    logo,
    "Build must not overwrite the header logo with a job card",
  );
  for (const page of pages) {
    const html = readFileSync(`dist/jobs/${page}`, "utf8");
    const id = page.slice(page.lastIndexOf("--") + 2, -5);
    const image = "https://www.hrwala.net/job-share-logo.png";
    assert.ok(html.includes(`<meta property="og:image" content="${image}"`), page);
    assert.ok(html.includes('property="og:image:width" content="512"'), page);
    assert.ok(!html.includes('property="og:title" content="Browse Jobs'), page);
    assert.ok(existsSync(`dist/og/jobs/${id}.png`), page);
    assert.deepEqual(
      readFileSync(`dist/og/jobs/${id}.png`),
      logo,
      "Legacy preview must also use header logo: " + page,
    );
    assert.ok(rules.includes(`job=${id}(&|$)`), page);
    assert.ok(rules.includes(`--${id}/?$`), "Old slug redirects for " + page);
  }
  console.log(
    `PASS: ${pages.length} job pages have header-logo previews, job metadata and legacy redirects.`,
  );
}
