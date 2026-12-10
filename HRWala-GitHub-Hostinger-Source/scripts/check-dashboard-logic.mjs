import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
async function load(path) {
  const compiled = ts.transpileModule(readFileSync(new URL(path, import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  return import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);
}
const { relatedMatch, matchesAlert, defaultAlertRule } = await load(
  "../supabase/functions/_shared/job-matching.ts",
);
assert.ok(relatedMatch("HR", "Human resources manager"));
assert.ok(relatedMatch("recruitment", "Talent acquisition lead"));
assert.ok(relatedMatch("developer", "React engineer"));
assert.ok(!relatedMatch("nurse", "Warehouse accountant"));
assert.ok(relatedMatch("payroll Lahore", "HR manager in Lahore"));
assert.ok(!relatedMatch("payroll Karachi", "HR manager in Lahore"));
const job = {
  jobTitle: "Human Resources Manager",
  industry: "Services",
  location: "Lahore",
  country: "Pakistan",
  jobType: "Full-time",
  salaryRange: "PKR 100,000 - 150,000 / month",
};
const rule = {
  ...defaultAlertRule,
  enabled: true,
  keywords: "recruitment",
  city: "Lahore",
  minSalary: "120000",
  maxSalary: "180000",
};
assert.ok(matchesAlert(job, rule));
assert.ok(!matchesAlert(job, { ...rule, city: "Karachi" }));
assert.ok(!matchesAlert(job, { ...rule, minSalary: "200000" }));
assert.ok(!matchesAlert({ ...job, salaryRange: "Not disclosed" }, rule));
assert.ok(!matchesAlert(job, { ...defaultAlertRule, enabled: true }));
assert.ok(!matchesAlert(job, { ...rule, enabled: false }));
const { correctEnglishToken } = await load("../src/job-portal/input-assistance.ts");
assert.equal(correctEnglishToken("experiance"), "experience");
assert.equal(correctEnglishToken("Managment"), "Management");
for (const word of ["mein", "hy", "hai", "krna", "kro", "Lahore", "Farrukh", "HRIS", "React"])
  assert.equal(correctEnglishToken(word), word);
console.log(
  "Relevance, explicit alert targeting, salary bounds, English typos and Roman Urdu preservation checks passed.",
);
