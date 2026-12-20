import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
const source = readFileSync(
  new URL("../src/job-portal/cv-executive-profile.ts", import.meta.url),
  "utf8",
);
const js = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { buildExecutiveProfile, applyExecutiveProfile } = await import(
  `data:text/javascript;base64,${Buffer.from(js).toString("base64")}`
);
const text = `HR leader with 20+ years of experience across Hospitality and Real Estate.
Combines HR technology and workforce analytics to improve operations.
Raised training participation from 32% to 68% and cut guest complaints by 12%.
Led HR teams for 1,200 employees.
CNIC: 35202-1234567-8
Hard-working and self-motivated team player.`;
const sections = [
  {
    id: "summary",
    title: "Summary",
    fields: [
      {
        id: "summary-text",
        label: "Details",
        value: text.split("\n").slice(0, 2).join("\n"),
        multiline: true,
      },
    ],
  },
  {
    id: "projects",
    title: "Projects",
    fields: [{ id: "p", label: "Details", value: "Original project details", multiline: true }],
  },
];
const draft = {
  experiences: JSON.stringify([
    { designation: "HR Manager", organization: "Example Hotel", from: "2020-01", to: "Present" },
  ]),
  skillEntries: JSON.stringify([
    { skill: "Talent acquisition" },
    { skill: "HR automation" },
    { skill: "Workforce analytics" },
  ]),
};
const profile = buildExecutiveProfile(text, draft, sections);
assert.ok(profile.split("\n").length >= 4 && profile.split("\n").length <= 6);
assert.ok(profile.split(/\s+/).length <= 100);
for (const fact of ["HR Manager", "20+ years", "Hospitality", "Talent acquisition", "32%", "1,200"])
  assert.ok(profile.includes(fact));
assert.doesNotMatch(profile, /CNIC|35202|hard-working|self-motivated|team player/i);
const applied = applyExecutiveProfile(text, draft, sections);
assert.equal(applied[0].title, "Executive Profile");
assert.deepEqual(applied[1], sections[1]);
const sparse = buildExecutiveProfile("Education\nMBA\n2020", {}, []);
assert.equal(sparse, "");
assert.deepEqual(applyExecutiveProfile("", {}, []), []);
console.log(
  "Executive profile checks passed: 4-6 factual lines, 100-word cap, source numbers retained, personal/vague claims excluded, sparse CV does not invent facts.",
);
