import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
async function load(file) {
  const compiled = ts.transpileModule(readFileSync(new URL(file, import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  return import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);
}
const { parseCvText, mergeCvDraft } = await load("../src/job-portal/cv-profile-parser.ts");
const { extractCvSections, readCvSections } = await load("../src/job-portal/cv-extra-sections.ts");
const text = `Ayesha Khan
Email: cv@example.com
Phone: 0300 1234567
City: Lahore
LinkedIn: https://example.com/ayesha
Executive Profile
HR technology leader with 20 years of experience.
Core Technology Based Competencies
Talent acquisition
HR automation
Creations & Innovations
Project: HR careers portal
Website: https://example.com
Professional Experience
HR Manager at Acme Ltd
Jan 2020 - Present
Managed team schedules and training.
Academics
MBA in Human Resources | Example University | 2018
Certifications
Certification: SHRM-CP
Issuer: SHRM
Completion year: 2022
Skills
HRIS (Advanced), Training
Languages
English: Fluent
Urdu: Native
Additional Information
Willing to relocate: Yes`;
const parsed = parseCvText(text, ["Lahore"], true);
const extras = extractCvSections(text);
assert.equal(JSON.parse(parsed.experiences)[0].to, "Present");
assert.match(JSON.parse(parsed.expertiseEntries)[0].responsibility, /Managed team/);
assert.equal(JSON.parse(parsed.certifications)[0].degree, "SHRM-CP");
assert.equal(JSON.parse(parsed.skillEntries)[0].skill, "HRIS");
assert(extras.some((section) => section.title === "Executive Profile"));
assert(extras.some((section) => section.title === "Core Technology Based Competencies"));
assert(
  extras.some(
    (section) =>
      section.title === "Languages" &&
      section.fields.some((field) => field.label === "English" && field.value === "Fluent"),
  ),
);
assert(extras.some((section) => section.fields.some((field) => field.label === "LinkedIn")));
assert(extras.some((section) => section.fields.some((field) => field.options?.includes("No"))));
parsed.cvSections = JSON.stringify(extras);
const merged = mergeCvDraft(
  { email: "signup@example.com", fullName: "Chosen name", city: "Multan" },
  parsed,
  true,
);
assert.equal(merged.email, "signup@example.com");
assert.equal(merged.fullName, "Chosen name");
assert.equal(merged.city, "Multan");
assert.deepEqual(readCvSections(merged), extras);
const sections = readCvSections(merged);
sections[0].fields[0].value = "Edited detail";
sections[1].fields = sections[1].fields.slice(1);
const saved = { ...merged, cvSections: JSON.stringify(sections.slice(0, -1)) };
assert.equal(readCvSections(saved)[0].fields[0].value, "Edited detail");
assert.equal(readCvSections(saved).length, extras.length - 1);
assert.deepEqual(mergeCvDraft(saved, parsed, true), saved);
assert.deepEqual(readCvSections({ cvSections: '{"bad":true}' }), []);
assert.deepEqual(extractCvSections(""), []);
assert(!extractCvSections("Education\nBS Computing | Example University | 2020").length);
for (const addresses of [
  "Address 1: House 1, Lahore\nAddress 2: House 2, Islamabad\nAddress 3: House 3, Karachi",
  "Current Address: House 1, Lahore\nPermanent Address: House 2, Islamabad\nPostal Address: House 3, Karachi",
  "Address: House 1, Lahore | Address: House 2, Islamabad | Address: House 3, Karachi",
]) {
  const input = `Personal Information\n${addresses}\nEducation\nBS | Example University | 2020`;
  const mapped = parseCvText(input, ["Lahore", "Islamabad", "Karachi"], true);
  assert.equal(mapped.city, "House 1, Lahore");
  assert.equal(mapped.address2, "House 2, Islamabad");
  const extras = extractCvSections(input);
  const additional = extras.find((section) => section.title === "Additional Addresses");
  assert.equal(additional.fields.length, 1);
  assert.equal(additional.fields[0].label, "Address 3");
  assert.equal(additional.fields[0].value, "House 3, Karachi");
  assert.equal(mergeCvDraft({}, mapped, true).address2, "House 2, Islamabad");
  assert.equal(
    mergeCvDraft({ address2: "My edited address" }, mapped, true).address2,
    "My edited address",
  );
}
console.log(
  "Extended CV tests passed: all base mappings, added sections, explicit dropdowns, current jobs, identity preservation, edit/delete persistence and idempotent merging.",
);
