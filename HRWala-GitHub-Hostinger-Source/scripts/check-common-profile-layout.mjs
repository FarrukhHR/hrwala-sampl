process.on("uncaughtException", (error) => {
  console.error(error.message);
  process.exit(1);
});
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
function compile(source) {
  let js = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
  for (const name of ["react/jsx-runtime", "react"])
    js = js.replaceAll('"' + name + '"', JSON.stringify(import.meta.resolve(name)));
  return "data:text/javascript;base64," + Buffer.from(js).toString("base64");
}
const { candidateProfileFromRecord: adapt } = await import(
  compile(
    readFileSync(new URL("../src/job-portal/candidate-profile-record.ts", import.meta.url), "utf8"),
  )
);
let source = readFileSync(
  new URL("../src/job-portal/CandidateProfile.tsx", import.meta.url),
  "utf8",
).replace(/^import (?!.*from ["']react["']).*;\r?$/gm, "");
source =
  `const formatPhone=v=>v||'';const formatInternationalPhone=v=>v||'';const RichResponsibilities=({html})=>html;const ProfileCredentialEntry=({title})=>title;const formatYearLabel=v=>v;const formatCNIC=v=>v||'';const displayBirthDate=v=>v||'';const ageFromBirthDate=()=>'';const richTextToPlainText=v=>(v||'').replace(/<[^>]+>/g,'');const readCvSections=d=>JSON.parse(d.cvSections||'[]');const CvProfileContent=({text})=>text;const ProfileAcademics=({rows})=>rows.length?'ACADEMICS_SECTION':null;\n` +
  source;
const { default: Profile } = await import(compile(source));
const empty = {
  id: "one",
  fullName: "First Candidate",
  headline: "Candidate",
  email: "",
  contact: "",
  city: "",
  gender: "",
  dob: "",
  age: "",
  cnic: "",
  photoUrl: "",
  sector: "",
  experienceYears: "",
  educationLevel: "",
  academics: [],
  certifications: [],
  professions: [],
  experiences: [],
  expertise: [],
  skills: [],
  updatedAt: "",
};
const rich = {
  ...empty,
  id: "two",
  fullName: "Second Candidate",
  gender: "Female",
  dependents: "0",
  experiences: [["Engineer", "Example Company"]],
  certifications: [["Example Certificate", "Human Resources", "Example Institute", "2020"]],
  academics: [["MBA", "Business", "Example University", "2020"]],
};
const before = JSON.stringify([empty, rich]);
const render = (record, extra = {}) =>
  renderToStaticMarkup(createElement(Profile, { ...adapt(record), ...extra }));
const sparse = render(empty);
assert.ok(sparse.includes('data-profile-layout="approved-2026-12-13"'));
assert.ok(!sparse.includes("Farrukh"));
assert.ok(!sparse.includes("<h2>"));
assert.ok(!sparse.includes("Not provided"));
assert.ok(!sparse.includes("Second Candidate"));
assert.ok(!sparse.includes("Download profile"));
const full = render(rich);
assert.ok(full.includes("Second Candidate"));
assert.ok(full.includes("Professional Experience"));
assert.ok(full.includes("Number of Dependents"));
assert.ok(full.includes("<dd>0</dd>"));
assert.ok(full.indexOf("Personal Details") > full.indexOf("ACADEMICS_SECTION"));
assert.ok(full.indexOf("Professional Experience") < full.indexOf("ACADEMICS_SECTION"));
assert.ok(!full.includes("First Candidate"));
assert.equal(JSON.stringify([empty, rich]), before);
const legacy = {
  ...empty,
  educationLevel: "MBA",
  sector: "Hospitality",
  experienceYears: "5 years",
};
const legacyHtml = render(legacy);
assert.equal(adapt(legacy).academics[0][0], "MBA");
assert.ok(legacyHtml.includes("5 years"));
assert.ok(legacyHtml.includes("Hospitality"));
const formattedEmpty = render(empty, {
  draft: {
    fullName: "First Candidate",
    cvSections: JSON.stringify([
      {
        id: "empty",
        title: "Executive Profile",
        fields: [{ id: "details", label: "Details", value: "<p><br></p>", multiline: true }],
      },
    ]),
  },
});
assert.ok(!formattedEmpty.includes("<h2>Executive Profile</h2>"));
console.log(
  "Common profile checks passed: shared section structure, separate user data, hidden empty fields/sections, preserved zero values and readonly controls.",
);

const sections = [
  "Executive Profile",
  "Creations & Innovations",
  "Core Competencies",
  "HR Technology",
];
const complete = render(
  { ...rich, skills: [["Training, Hiring", "", "Expert", "5 Years", "Example Company"]] },
  {
    draft: {
      ...adapt(rich).draft,
      cvSections: JSON.stringify(
        sections.map((title, i) => ({
          id: "reference-" + i,
          title,
          fields: [
            {
              id: "body-" + i,
              label: "Details",
              value: "Supplied account information " + i,
              multiline: true,
            },
          ],
        })),
      ),
    },
  },
);
const expected = [
  "Executive Profile",
  "Creations &amp; Innovations",
  "Skill Set",
  "Core Competencies",
  "Professional Experience",
  "Areas of Expertise",
  "ACADEMICS_SECTION",
  "Certifications",
  "Personal Details",
];
let previous = -1;
for (const title of expected) {
  const at = complete.indexOf(title);
  assert.ok(at > previous, "Approved section order: " + title);
  previous = at;
}
for (const [file, pattern] of [
  ["CandidateDashboard.tsx", /<CandidateProfile/],
  ["EmployerCandidates.tsx", /<CandidateProfile/],
  ["EmployeeProfileDocument.tsx", /<CandidateProfile/],
  ["profile-downloads.tsx", /<CandidateProfile/],
])
  assert.match(
    readFileSync(new URL("../src/job-portal/" + file, import.meta.url), "utf8"),
    pattern,
  );
console.log(
  "Approved 13 December layout verified across existing/new/legacy profile data and all canonical consumers.",
);

const suppliedCv = JSON.stringify([
  {
    id: "summary",
    title: "Executive Profile",
    fields: [
      {
        id: "details",
        label: "Details",
        value: "This candidate supplied a summary.",
        multiline: true,
      },
    ],
  },
]);
const withCv = adapt({
  ...empty,
  address2: "Second supplied address",
  country2: "Pakistan",
  cvSections: suppliedCv,
});
assert.equal(withCv.draft.cvSections, suppliedCv);
assert.equal(withCv.draft.address2, "Second supplied address");
assert.ok(
  render({ ...empty, cvSections: suppliedCv }).includes("This candidate supplied a summary."),
);
console.log(
  "Existing directory records preserve authorized CV sections and second addresses in the shared template.",
);

const personalRecord={...empty,email:'personal@example.invalid',contact:'+923001234567',whatsapp:'+923009876543',whatsappCountry:'PK',country:'Pakistan',city:'Lahore',country2:'United Arab Emirates',address2:'Dubai',gender:'Female',cnic:'35202-1234567-1',dob:'1990-01-01',age:'36',maritalStatus:'Single',dependents:'0'};
const personalHtml=render(personalRecord);
const personalSection=personalHtml.match(/<section[^>]*aria-label="Personal Details"[^>]*>([\s\S]*?)<\/section>/)?.[1]||'';
for(const value of ['personal@example.invalid','+923001234567','+923009876543','Pakistan','Lahore','United Arab Emirates','Dubai','Female','35202-1234567-1','1990-01-01','Single','<dd>0</dd>']) assert(personalSection.includes(value),'Missing personal field: '+value);
assert.equal(adapt(personalRecord).draft.whatsapp,'+923009876543');
assert(!render({...empty,whatsapp:''}).includes('WhatsApp number'));
console.log('PASS populated personal details, WhatsApp adapter, both addresses and zero dependents; empty fields remain hidden.');
