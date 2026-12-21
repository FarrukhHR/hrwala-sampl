import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
function load(file, dependencies = {}) {
  const exports = {};
  const source = ts.transpileModule(readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  vm.runInNewContext(source, {
    exports,
    require: (name) => {
      if (dependencies[name]) return dependencies[name];
      throw Error(name);
    },
    Intl,
    Date,
    encodeURIComponent,
  });
  return exports;
}
const format = load("src/job-portal/job-format.ts");
const suffixes = {
  Monthly: "month",
  Yearly: "year",
  Quarterly: "quarter",
  "Half-yearly": "6 months",
  Weekly: "week",
  Daily: "day",
  Hourly: "hour",
  "Per project": "project",
};
for (const [period, suffix] of Object.entries(suffixes))
  assert.equal(
    format.formatSalary("10,000", "20,000", period, "PKR"),
    `PKR 10,000 \u2013 20,000 / ${suffix}`,
  );
assert.equal(format.formatSalary("10,000", "10,000", "None", "USD"), "USD 10,000");
assert.equal(format.formatSalary("", "", "Monthly", "PKR"), "");
assert.equal(format.salaryLabel("", "Internship"), "Internship");
assert.equal(format.salaryLabel(undefined, "Contract"), "Contract");
assert.equal(format.salaryLabel("", "Full-time"), "");
assert.equal(format.salaryLabel("USD 100 / hour", "Contract"), "USD 100 / hour");
assert.equal(format.salaryIsOptional("Contract"), true);
assert.equal(format.salaryIsOptional("Internship"), true);
assert.equal(format.salaryIsOptional("Full-time"), false);
assert.equal(format.salaryPeriodFromValue("PKR 50,000 / month"), "Monthly");
const seo = load("src/job-portal/job-seo.ts", { "./job-format.ts": format });
const job = {
  id: "test",
  jobTitle: "Test",
  companyName: "Example",
  country: "Pakistan",
  location: "Lahore",
  jobType: "Contract",
  postedAt: "2026-12-21",
  salaryRange: "USD 30,000 - 60,000 / quarter",
  salaryCurrency: "USD",
  salaryPeriod: "Quarterly",
  roleSpecs: "Role",
  education: "",
  experienceYears: "",
  skills: "",
};
const schema = seo.jobSchema(job);
assert.equal(schema.baseSalary.currency, "USD");
assert.equal(schema.baseSalary.value.unitText, "MONTH");
assert.equal(schema.baseSalary.value.minValue, 10000);
assert.equal(schema.baseSalary.value.maxValue, 20000);
assert.equal(seo.jobSchema({ ...job, salaryPeriod: "Yearly" }).baseSalary.value.unitText, "YEAR");
assert.equal(seo.jobSchema({ ...job, salaryPeriod: "None" }).baseSalary, undefined);
assert.equal(seo.jobSchema({ ...job, salaryRange: "" }).baseSalary, undefined);
console.log(
  "PASS salary periods/currency, None, optional Internship/Contract labels, legacy monthly jobs and correct salary metadata.",
);
