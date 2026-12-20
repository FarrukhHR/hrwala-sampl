import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const source = readFileSync(
  new URL("../src/job-portal/cv-profile-parser.ts", import.meta.url),
  "utf8",
);
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { parseCvText, mergeCvDraft, repairCvAcademicRow } = await import(
  `data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`
);
// College names (including plurals) must never become subjects.
for (const separator of ["\n", " | ", "\t"]) {
  const row = JSON.parse(
    parseCvText(
      `Education\nICS (Physics)${separator}Punjab Group of Colleges, Main Campus${separator}2022`,
    ).academics,
  )[0];
  assert.equal(row.institution, "Punjab Group of Colleges, Main Campus");
  assert.equal(row.fieldOfStudy, "Physics");
  assert.equal(row.completionYear, "2022");
}
for (const school of [
  "Beaconhouse Schools",
  "City Academies",
  "Technical Institutes",
  "Board of Intermediate Education",
]) {
  const row = JSON.parse(parseCvText(`Education\nICS\n${school}\n2021`).academics)[0];
  assert.equal(row.institution, school);
  assert.equal(row.fieldOfStudy, "");
}
const oldRow = {
  degree: "ICS (Physics)",
  fieldOfStudy: "Punjab Group of Colleges, Main Campus",
  institution: "",
  completionYear: "2022",
};
assert.deepEqual(repairCvAcademicRow(oldRow), {
  ...oldRow,
  fieldOfStudy: "Physics",
  institution: oldRow.fieldOfStudy,
});
const editedRow = { ...oldRow, institution: "My selected institution" };
assert.deepEqual(repairCvAcademicRow(editedRow), editedRow);
const cv = `Ayesha Khan
Email: cv-email@example.com
Phone: +92 300 1234567
City: Lahore
Gender: Female
Date of Birth: 15/04/1995
CNIC: 35202-1234567-8
Education
BS in Computer Science | University of Lahore | 2017
MBA | Punjab University | 2020
Certifications
Certification: AWS Cloud Practitioner
Issuer: Amazon Web Services
Completion year: 2023
Certification: Scrum Master
Issuer: Scrum Alliance
Work Experience
Software Engineer at Acme Ltd
City: Lahore
Jan 2021 - Dec 2023
Developed customer applications
Senior Developer | Example Ltd | Karachi
From: Jan 2024
To: Present
Expertise
Project planning: Coordinated delivery schedules
Skills
JavaScript (Advanced), SQL, Communication
Skill: React
Level: Expert
Years practiced: 4 Years
Profession
Profession: Information Technology
Sector: Services
Experience years: 5 Years
References
Dr Reference Person
City: Islamabad`;
const parsed = parseCvText(cv);
assert.equal(parsed.contact, "+92 300 1234567");
assert.equal(parsed.dob, "1995-04-15");
assert.equal(parsed.city, "Lahore");
assert.equal(parsed.gender, "Female");
assert.equal(parsed.cnic, "35202-1234567-8");
const education = JSON.parse(parsed.academics);
assert.equal(education.length, 2);
assert.equal(education[0].fieldOfStudy, "Computer Science");
assert.equal(education[0].institution, "University of Lahore");
assert.equal(education[1].completionYear, "2020");
const jobs = JSON.parse(parsed.experiences);
assert.equal(jobs.length, 2);
assert.equal(jobs[0].organization, "Acme Ltd");
assert.equal(jobs[0].from, "2021-01");
assert.equal(jobs[0].to, "2023-12");
assert.equal(jobs[1].city, "Karachi");
assert.equal(jobs[1].to, ""); // Never fabricate a date for a current job.
for (const key of ["certifications", "expertiseEntries", "skillEntries", "professionEntries"])
  assert.equal(parsed[key], undefined);
const merged = mergeCvDraft(
  {
    email: "signup@example.com",
    fullName: "Chosen Name",
    city: "Multan",
    academics: '[{"degree":"","institution":""}]',
  },
  parsed,
);
assert.equal(merged.email, "signup@example.com");
assert.equal(merged.fullName, "Chosen Name");
assert.equal(merged.city, "Multan");
assert.equal(merged.academics, parsed.academics);
assert.deepEqual(mergeCvDraft(merged, parsed), merged); // Reload/retry is idempotent.
assert.equal(
  mergeCvDraft({ academics: '[{"degree":"Edited degree"}]' }, parsed).academics,
  '[{"degree":"Edited degree"}]',
);
assert.deepEqual(parseCvText(""), {});
const sparse = parseCvText("Skills\nReact, SQL");
for (const key of [
  "gender",
  "dob",
  "cnic",
  "city",
  "academics",
  "experiences",
  "professionEntries",
])
  assert.equal(sparse[key], undefined);
assert.deepEqual(sparse, {});
assert.equal(parseCvText("Date of Birth: 31/02/1995").dob, undefined);
assert.equal(parseCvText("Date of Birth: 15 April 1995").dob, "1995-04-15");
assert.equal(
  parseCvText(
    "Education\nBS in Computing | Example University | 2023 - Present",
  ).academics.includes('"completionYear":""'),
  true,
);
assert.equal(
  parseCvText("Work Experience\nDeveloper at Acme\n2020 - 2023").experiences.includes('"from":""'),
  true,
);
assert.equal(
  parseCvText("Lahore, Pakistan\nWork Experience\nDeveloper at Acme\nCity: Karachi", [
    "Lahore",
    "Karachi",
  ]).city,
  "Lahore",
);
assert.equal(
  JSON.parse(
    parseCvText("Education\nBachelor of Science in Computer Science | Example University | 2020")
      .academics,
  )[0].fieldOfStudy,
  "Computer Science",
);
assert.equal(
  JSON.parse(
    parseCvText("Experience\nSoftware Developer\nLahore\nAcme Inc\nJan 2020 - Dec 2022", ["Lahore"])
      .experiences,
  )[0].organization,
  "Acme Inc",
);
const varied = parseCvText(`RESUME
Hassan Ali
Personal Information:
Date of Birth: 2 February 1994
Education and Qualifications
FSc Pre Engineering | Government College | 2012
B.Sc. Computer Science
National University
2012 - 2016
Relevant Experience
Data Analyst at Example Inc
09/2020 - Sept. 2022
Senior Analyst | Next Company | Lahore
Oct-2022 to Present`);
assert.equal(varied.fullName, "Hassan Ali");
assert.equal(JSON.parse(varied.academics).length, 2);
assert.equal(JSON.parse(varied.academics)[1].institution, "National University");
assert.equal(JSON.parse(varied.experiences)[0].from, "2020-09");
assert.equal(JSON.parse(varied.experiences)[0].to, "2022-09");
assert.equal(JSON.parse(varied.experiences)[1].from, "2022-10");
assert.equal(mergeCvDraft({}, { skillEntries: '[{"skill":"SQL"}]' }).skillEntries, undefined);
console.log(
  "CV autofill checks passed: only the three requested tabs, multiple rows, missing fields, invalid dates, current jobs, email isolation and preserved edits.",
);

// Exercise the real PDF reader with a generated CV, including its worker.
const canvas = await import("@napi-rs/canvas");
for (const name of ["DOMMatrix", "ImageData", "Path2D"]) globalThis[name] ||= canvas[name];
// PDF.js 6 targets browsers with Uint8Array.toHex; Node 24 needs this shim.
Uint8Array.prototype.toHex ||= function () {
  return Buffer.from(this).toString("hex");
};
const readerSource = readFileSync(new URL("../src/job-portal/cv-text.ts", import.meta.url), "utf8");
let readerJs = ts.transpileModule(readerSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
readerJs = readerJs
  .replace(
    'import pdfWorkerUrl from "pdfjs-dist/legacy/build/pdf.worker.min.mjs?url";',
    `const pdfWorkerUrl=${JSON.stringify(import.meta.resolve("pdfjs-dist/legacy/build/pdf.worker.min.mjs"))};`,
  )
  .replace(
    'import("pdfjs-dist/legacy/build/pdf.mjs")',
    `import(${JSON.stringify(import.meta.resolve("pdfjs-dist/legacy/build/pdf.mjs"))})`,
  )
  .replace('import("fflate")', `import(${JSON.stringify(import.meta.resolve("fflate"))})`)
  .replace(
    'import("pdfjs-dist/build/pdf.worker.min.mjs?url")',
    `Promise.resolve({ default: ${JSON.stringify(import.meta.resolve("pdfjs-dist/build/pdf.worker.min.mjs"))} })`,
  );
const { readCvText } = await import(
  `data:text/javascript;base64,${Buffer.from(readerJs).toString("base64")}`
);
const { jsPDF } = await import("jspdf");
const pdf = new jsPDF();
pdf.setFontSize(10);
const pdfLines = cv.split("\n");
for (let i = 0; i < pdfLines.length; i++) pdf.text(pdfLines[i], 15, 15 + i * 5);
const file = new File([pdf.output("arraybuffer")], "sample-cv.pdf", { type: "application/pdf" });
const pdfDraft = parseCvText(await readCvText(file));
assert.equal(pdfDraft.city, parsed.city);
for (const section of ["academics", "experiences"])
  assert.deepEqual(JSON.parse(pdfDraft[section]), JSON.parse(parsed[section]));
const tablePdf = new jsPDF();
tablePdf.setFontSize(10);
tablePdf.text("Education", 15, 15);
tablePdf.text("BS", 15, 25);
tablePdf.text("Computer Science", 45, 25);
tablePdf.text("City University", 110, 25);
tablePdf.text("2021", 180, 25);
const tableDraft = parseCvText(
  await readCvText(
    new File([tablePdf.output("arraybuffer")], "table-cv.pdf", { type: "application/pdf" }),
  ),
);
assert.deepEqual(JSON.parse(tableDraft.academics)[0], {
  degree: "BS",
  fieldOfStudy: "Computer Science",
  institution: "City University",
  completionYear: "2021",
});
const blank = new jsPDF();
await assert.rejects(
  readCvText(new File([blank.output("arraybuffer")], "scanned.pdf")),
  /no readable text/,
);
await assert.rejects(readCvText(new File(["old Word document"], "legacy.doc")), /older DOC/);
console.log(
  "PDF extraction checks passed: real PDF-to-profile mapping, empty/scanned PDF fallback, legacy DOC fallback.",
);
