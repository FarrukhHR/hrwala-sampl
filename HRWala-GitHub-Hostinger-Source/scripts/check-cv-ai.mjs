import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";
function load(file, dependencies = {}) {
  const source = fs.readFileSync(file, "utf8").replaceAll("import.meta.env", "globalThis.__env");
  const code = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
  }).outputText;
  const exports = {};
  const context = {
    exports,
    require: (id) => {
      assert(id in dependencies, `Unexpected import ${id}`);
      return dependencies[id];
    },
    console,
    Date,
    AbortSignal,
    globalThis: { __env: {} },
  };
  vm.runInNewContext(code, context, { filename: file });
  return exports;
}
const parser = load("src/job-portal/cv-profile-parser.ts");
const { sanitizeCvExtraction } = load("supabase/functions/_shared/cv-extraction.ts");
const mapping = load("src/job-portal/cv-ai-mapping.ts", { "./cv-profile-parser": parser });
const text = `Ayesha Demo
Phone: +92 300 1234567
City: Lahore
Gender: Female
Date of Birth: 15 April 1995
Education
ICS (Physics) | Punjab Group of Colleges | 2022
Professional Experience
Software Engineer | Example Labs | Lahore
Jan 2021 - Dec 2023
Built internal tools.
Senior Developer | New Co
Jan 2024 - Present
Led delivery.
Skills
React - Advanced`;
const raw = {
  is_cv: true,
  personal: [
    { field: "fullName", value: "Ayesha Demo", evidence: "Ayesha Demo" },
    { field: "city", value: "Lahore", evidence: "City: Lahore" },
    { field: "gender", value: "Male", evidence: "Gender: Female" },
    { field: "country", value: "Pakistan", evidence: "City: Lahore" },
    { field: "email", value: "fake@example.invalid", evidence: text },
    { field: "dob", value: "15 April 1995", evidence: "Date of Birth: 15 April 1995" },
  ],
  academics: [
    {
      degree: "ICS (Physics)",
      fieldOfStudy: "Physics",
      institution: "Punjab Group of Colleges",
      completionYear: "2022",
      evidence: "ICS (Physics) | Punjab Group of Colleges | 2022",
    },
  ],
  experiences: [
    {
      designation: "Software Engineer",
      organization: "Example Labs",
      city: "Lahore",
      country: "",
      from: "Jan 2021",
      to: "Dec 2023",
      responsibilities: "Built internal tools.",
      evidence: `Software Engineer | Example Labs | Lahore
Jan 2021 - Dec 2023
Built internal tools.`,
    },
    {
      designation: "Senior Developer",
      organization: "New Co",
      city: "",
      country: "",
      from: "Jan 2024",
      to: "Present",
      responsibilities: "Led delivery.",
      evidence: `Senior Developer | New Co
Jan 2024 - Present
Led delivery.`,
    },
  ],
  certifications: [],
  skills: [
    {
      skill: "React",
      tools: "",
      practiced: "5 Years",
      level: "Advanced",
      evidence: "React - Advanced",
    },
  ],
};
const clean = sanitizeCvExtraction(raw, text);
assert.equal(clean.personal.gender, undefined);
assert.equal(clean.personal.country, undefined);
assert.equal(clean.personal.email, undefined);
assert.equal(clean.skills[0].practiced, "");
assert.equal(clean.academics[0].institution, "Punjab Group of Colleges");
const local = {
  academics: JSON.stringify([
    {
      degree: "ICS (Physics)",
      fieldOfStudy: "Punjab Group of Colleges",
      institution: "",
      completionYear: "2022",
    },
  ]),
  experiences: JSON.stringify([
    {
      designation: "Software Engineer",
      organization: "Example Labs",
      city: "Lahore",
      from: "2021-01",
      to: "2023-12",
    },
  ]),
  expertiseEntries: JSON.stringify([{ responsibility: "Built internal tools.", details: "" }]),
  cvSections: "original sections",
};
const result = mapping.applyAiCvExtraction(local, clean);
assert.equal(JSON.parse(result.academics).length, 1);
assert.equal(JSON.parse(result.academics)[0].fieldOfStudy, "Physics");
assert.equal(JSON.parse(result.academics)[0].institution, "Punjab Group of Colleges");
assert.equal(JSON.parse(result.experiences).length, 2);
assert.equal(JSON.parse(result.experiences)[0].from, "2021-01");
assert.equal(JSON.parse(result.experiences)[1].to, "Present");
assert.equal(result.dob, "1995-04-15");
assert.equal(result.cvSections, "original sections");
assert.equal(JSON.parse(result.expertiseEntries)[1].responsibility, "Led delivery.");
assert.equal(parser.normalizeCvFieldValue("from", "2020"), "");
const user = parser.mergeCvDraft(
  {
    fullName: "User edited name",
    email: "signup@example.invalid",
    academics: "user edited education",
  },
  result,
  true,
);
assert.equal(user.fullName, "User edited name");
assert.equal(user.email, "signup@example.invalid");
assert.equal(user.academics, "user edited education");
let response = { data: { extracted: clean }, error: null };
const { refineCvWithAI } = load("src/job-portal/cv-ai.ts", {
  "../supabase": { supabase: { functions: { invoke: async () => response } } },
  "./cv-ai-mapping": mapping,
});
assert.equal((await refineCvWithAI(text, local)).enhanced, true);
response = { data: null, error: new Error("Network down") };
assert.equal((await refineCvWithAI(text, local)).draft, local);
response = { data: { extracted: clean }, error: null };
const controller = new AbortController();
controller.abort();
assert.equal((await refineCvWithAI(text, local, controller.signal)).draft, local);
console.log(
  "PASS AI CV: source-grounded facts only, no inferred gender/country/duration, correct education and job mapping, dates, preserved user edits, fallback and cancellation.",
);
