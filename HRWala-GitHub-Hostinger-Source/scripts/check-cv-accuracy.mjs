import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
const compiled = ts.transpileModule(
  readFileSync(new URL("../src/job-portal/cv-profile-parser.ts", import.meta.url), "utf8"),
  { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } },
).outputText;
const { parseCvText, mergeCvDraft } = await import(
  `data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`
);
const parse = (text) => parseCvText(text, ["Lahore", "Karachi"], true);
const education = JSON.parse(
  parse(`Education
BS | Computer Science | Example University | 2017 – 2021
MBA
College: Punjab Group of Colleges
Major: Human Resources
Year of completion: 2020 - 2022
M Phil (Physics) | National University | Expected 2027`).academics,
);
assert.equal(education.length, 3);
assert.equal(education[0].fieldOfStudy, "Computer Science");
assert.equal(education[0].completionYear, "2021");
assert.equal(education[1].institution, "Punjab Group of Colleges");
assert.equal(education[1].completionYear, "2022");
assert.equal(education[2].completionYear, "");
for (const range of ["Aug 2024 – Mar 2025", "08/2024 to 03/2025", "2024-08 - 2025-03"]) {
  for (const header of [
    `Data Analyst | Acme Ltd | Lahore | ${range}`,
    `${range} | Data Analyst | Acme Ltd | Lahore`,
  ]) {
    const job = JSON.parse(parse(`Work Experience\n${header}`).experiences)[0];
    assert.deepEqual(job, {
      designation: "Data Analyst",
      organization: "Acme Ltd",
      city: "Lahore",
      from: "2024-08",
      to: "2025-03",
    });
  }
}
const experience = parse(`Professional Experience
Software Engineer at Acme Ltd
Jan 2020 - Dec 2022
Key Responsibilities
• Optimized customer support workflows.
• Trained 10 team members.
Senior Developer | Next Company | Karachi
Jan 2023 - Now
Implemented reporting dashboards.`);
const jobs = JSON.parse(experience.experiences);
assert.equal(jobs.length, 2);
assert.equal(jobs[0].organization, "Acme Ltd");
assert.equal(jobs[1].to, "Present");
assert.equal(jobs[1].organization, "Next Company");
const duties = JSON.parse(experience.expertiseEntries);
assert.match(duties[0].responsibility, /Optimized customer support workflows/);
assert.match(duties[0].responsibility, /Trained 10 team members/);
assert.doesNotMatch(duties[0].responsibility, /Implemented/);
assert.match(duties[1].responsibility, /Implemented reporting/);
assert.equal(
  JSON.parse(parse("Education\nDegree: BS\nCompletion year: 2018 - 2022").academics)[0]
    .completionYear,
  "2022",
);
assert.equal(
  JSON.parse(parse("Experience\nDeveloper at Acme\n2020 - 2023").experiences)[0].from,
  "",
); // No invented month.
assert.equal(
  mergeCvDraft({ experiences: '[{"designation":"My edited job"}]' }, experience, true).experiences,
  '[{"designation":"My edited job"}]',
);
console.log(
  "CV accuracy checks passed: subject/institution columns, completion ranges, pending degrees, date layouts, current jobs, responsibility ownership and preserved edits.",
);
const narrative = parse(`Experience
IT Department Manager | Acme Ltd
Aug 2024 - Mar 2025
Reporting to Director of Operations
Collaboration with the sales manager improved customer service.
Worked as a developer at several client sites.
The team lead was responsible for quality.
• IT Support Officer | Next Company
Apr 2025 - Present
Help customers resolve technical problems.
Report to the manager at head office.`);
assert.deepEqual(
  JSON.parse(narrative.experiences).map((row) => row.designation),
  ["IT Department Manager", "IT Support Officer"],
);
const descriptions = JSON.parse(narrative.expertiseEntries);
assert.match(descriptions[0].responsibility, /Reporting to Director/);
assert.match(descriptions[0].responsibility, /Worked as a developer/);
assert.doesNotMatch(descriptions[0].responsibility, /Help customers/);
assert.match(descriptions[1].responsibility, /Help customers/);
assert.match(descriptions[1].responsibility, /Report to the manager/);
console.log(
  "Experience heading checks passed: paragraph role words do not create jobs; bulleted titles and description ownership are preserved.",
);
