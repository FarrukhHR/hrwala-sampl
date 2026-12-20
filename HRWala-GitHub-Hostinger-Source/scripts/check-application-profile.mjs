import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
const base = new URL("../src/job-portal/", import.meta.url);
const applications = readFileSync(new URL("applications.ts", base), "utf8");
const ast = ts.createSourceFile("applications.ts", applications, ts.ScriptTarget.Latest, true);
const helpers = ast.statements
  .filter(
    (node) =>
      ts.isFunctionDeclaration(node) &&
      ["formatProfileMonth", "experiencePeriod"].includes(node.name?.text),
  )
  .map((node) => node.getText(ast))
  .join("\n");
const adapter = readFileSync(new URL("application-profile.ts", base), "utf8").replace(
  /^import .*;\r?$/gm,
  "",
);
const compiled = ts.transpileModule(helpers + "\n" + adapter, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { applicationProfileProps } = await import(
  "data:text/javascript;base64," + Buffer.from(compiled).toString("base64")
);
const draft = {
  fullName: "Applicant A",
  cvSections: "saved formatted CV sections",
  dependents: "0",
  experiences: JSON.stringify([
    {
      designation: "Engineer",
      organization: "Example",
      city: "Lahore",
      country: "Pakistan",
      from: "2020-01",
      to: "2021-02",
      expertise: "<p>Saved responsibilities</p>",
    },
  ]),
  academics: JSON.stringify([
    {
      degree: "MBA",
      fieldOfStudy: "Business",
      institution: "University",
      completionYear: "2020",
      completionTo: "2021",
    },
  ]),
};
const profile = {
  draft,
  photoUrl: "submitted-photo",
  videoUrl: "shared-video",
  academics: [],
  certifications: [],
  professions: [],
  experiences: [["Engineer", "Example", "Lahore"]],
  expertise: [["<p>Saved responsibilities</p>", ""]],
  skills: [],
};
const app = { profile, avatarUrl: "avatar" };
const before = JSON.stringify(app);
const props = applicationProfileProps(app);
assert.equal(props.draft, draft);
assert.equal(props.photoUrl, "submitted-photo");
assert.equal(props.videoUrl, "shared-video");
assert.equal(props.readOnly, true);
assert.equal(props.experiences[0][6], "<p>Saved responsibilities</p>");
assert.equal(props.experiences[0][7], "Pakistan");
assert.equal(props.experiences[0][5], "1 year, 1 month");
assert.equal(props.academics[0][3], "2020");
assert.equal(JSON.stringify(app), before, "Rendering must not rewrite submitted data");
const legacy = { ...app, profile: { ...profile, draft: { fullName: "Applicant B" } } };
assert.equal(applicationProfileProps(legacy).experiences, profile.experiences);
assert.equal(applicationProfileProps(legacy).draft.fullName, "Applicant B");
assert.match(
  readFileSync(new URL("EmployerCandidates.tsx", base), "utf8"),
  /CandidateProfile \{\.\.\.applicationProfileProps/,
);
assert.match(
  readFileSync(new URL("profile-downloads.tsx", base), "utf8"),
  /profilePdf\(applicationProfileProps\(app,photoUrl\)\)/,
);
console.log(
  "PASS application profile parity: one adapter for preview/PDF, preserved saved draft/formatting/zero, restored legacy experience columns and no cross-account data.",
);
