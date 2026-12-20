import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
const source = ts.transpileModule(readFileSync("src/job-portal/cv-profile-parser.ts", "utf8"), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { parseCvText, mergeCvDraft } = await import(
  `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`
);
for (const heading of [
  "Certifications",
  "Professional Certifications",
  "Certificates & Training",
  "Licenses and Certifications",
  "Certifications, Training & Achievements",
]) {
  const parsed = parseCvText(
    `${heading}\nCertified Hospitality HR Manager (CHRM) | HR Management | Example University | 2013\nMaster Trainer, Hospitality | UNDP | 2015\nAcademics\nMBA | Human Resources | Another University | 2012`,
    [],
    true,
  );
  const rows = JSON.parse(parsed.certifications);
  assert.equal(rows.length, 2, heading);
  assert.deepEqual(rows[0], {
    degree: "Certified Hospitality HR Manager (CHRM)",
    fieldOfStudy: "HR Management",
    institution: "Example University",
    completionYear: "2013",
  });
  assert.equal(rows[1].degree, "Master Trainer, Hospitality");
  assert.equal(rows[1].institution, "UNDP");
  assert.equal(rows[1].completionYear, "2015");
  assert.equal(
    JSON.parse(mergeCvDraft({ certifications: "[]" }, parsed, true).certifications).length,
    2,
  );
  assert.equal(
    mergeCvDraft({ certifications: '[{"degree":"User edited"}]' }, parsed, true).certifications,
    '[{"degree":"User edited"}]',
  );
}
const labelled = JSON.parse(
  parseCvText(
    "Certificates\nCertificate: AWS Cloud Practitioner\nProvider: Amazon Web Services\nYear: 2024\nCertificate: First Aid\nIssuer: Red Cross\nCompletion Year: 2023",
    [],
    true,
  ).certifications,
);
assert.equal(labelled.length, 2);
assert.equal(labelled[0].institution, "Amazon Web Services");
const multiline = JSON.parse(
  parseCvText(
    "Certifications\nCertified Hospitality HR Manager (CHRM) | 2013\nAHLA, HRM, Engagement, OD\nSignature Leadership Development Program | 2018\nExample Academy",
    [],
    true,
  ).certifications,
);
assert.equal(multiline.length, 2);
assert.equal(multiline[0].institution, "AHLA, HRM, Engagement, OD");
assert.equal(multiline[1].institution, "Example Academy");
console.log(
  "Certification parsing passed: combined headings, title, provider, year, multiline rows, autofill and preservation of user edits.",
);
