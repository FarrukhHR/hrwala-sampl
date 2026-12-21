import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import * as React from "react";
import * as JSX from "react/jsx-runtime";
import * as ReactDOM from "react-dom";
import { renderToStaticMarkup } from "react-dom/server";
function load(file, dependencies = {}) {
  const exports = {};
  const source = ts.transpileModule(readFileSync(file, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
  vm.runInNewContext(source, {
    exports,
    require(name) {
      if (name === "react") return React;
      if (name === "react/jsx-runtime") return JSX;
      if (name === "react-dom") return ReactDOM;
      if (name.endsWith(".css")) return {};
      if (name in dependencies) return dependencies[name];
      throw Error(name);
    },
    Intl,
    Date,
    console,
    crypto,
    URL,
    setTimeout,
    clearTimeout,
  });
  return exports;
}
const format = load("src/job-portal/job-format.ts");
const optionSearch = load("src/job-portal/option-search.ts");
const { default: Select } = load("src/job-portal/SearchableSelect.tsx", {
  "./option-search": optionSearch,
});
const textArea = (props) =>
  React.createElement("textarea", { name: props.name, value: props.value || "", readOnly: true });
const { default: JobPost } = load("src/job-portal/EmployerJobPost.tsx", {
  "./GuidedJobFields": {
    default: ({ children }) => React.createElement(React.Fragment, null, children),
  },
  "./countries": { countries: ["Pakistan", "Canada", "Afghanistan"] },
  "./job-format": format,
  "./ResponsibilitiesEditor": { default: textArea, RichResponsibilities: () => null },
  "./ThemeDatePicker": {
    default: (props) =>
      React.createElement("input", {
        type: "date",
        name: props.name,
        value: props.value || "",
        readOnly: true,
      }),
  },
  "./SearchableSelect": { default: Select },
  "./live-jobs": { JobSessionExpiredError: class extends Error {} },
  "./personal-details": { localToday: () => "2026-12-21", profileCities: ["Lahore"] },
});
const base = {
  id: "test",
  jobTitle: "Test role",
  companyName: "Example",
  country: "Pakistan",
  location: "Lahore",
  experienceYears: "No experience required",
  education: "No formal education required",
  benefits: "",
  salaryRange: "",
  salaryCurrency: "",
  salaryPeriod: "None",
  jobLevel: "Entry Level",
  certification: "",
  skills: "Teamwork",
  technicalSkills: "",
  industry: "Services",
  workMode: "On-site",
  reportingTo: "",
  vacancies: "1",
  ageRange: "",
  maritalStatus: "",
  licenseRegistration: "",
  timeline: "2027-12-31",
  roleSpecs: "Example role",
  status: "Open",
  postedAt: "2026-12-21",
};
for (const jobType of ["Internship", "Contract", "Full-time"]) {
  const html = renderToStaticMarkup(
    React.createElement(JobPost, {
      editJob: { ...base, jobType },
      ownerEmail: "test@example.test",
      companyName: "Example",
      jobs: [],
      sectorOptions: ["Services"],
      onViewAllJobs() {},
      onJobPosted() {},
    }),
  );
  const minimum = html.match(/<input[^>]*name="salaryMinimum"[^>]*>/)?.[0];
  const gender = html.match(/<input[^>]*name="gender"[^>]*>/)?.[0];
  assert.ok(minimum, "Salary input rendered");
  assert.ok(gender, "Gender input rendered");
  assert.equal(minimum.includes('required=""'), jobType === "Full-time");
  assert.equal(gender.includes('required=""'), false);
  assert.ok(html.indexOf('name="jobType"') < html.indexOf('name="salaryMinimum"'));
  assert.ok(html.includes('name="salaryPeriod"'));
  assert.ok(html.includes('name="salaryCurrency"'));
  assert.equal(html.includes("Salary Range (optional)"), jobType !== "Full-time");
  assert.ok(!html.includes("Salary Range (PKR / month)"));
}
console.log(
  "PASS rendered form: job type before salary, optional Internship/Contract salary, required regular salary, optional gender, currency and period fields.",
);
