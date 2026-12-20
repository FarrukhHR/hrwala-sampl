import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
const compile = (s) =>
  ts.transpileModule(s, {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
const data = (js) => "data:text/javascript;base64," + Buffer.from(js).toString("base64");
const overviewUrl = data(compile(readFileSync("src/job-portal/company-overview.ts", "utf8")));
const { professionalCompanyOverview } = await import(overviewUrl);
const short = professionalCompanyOverview({
  companyName: "Example Company",
  sector: "Recruitment",
  city: "Lahore",
  overview: "Example Company is our company",
});
assert.match(short, /Recruitment|recruitment/);
assert.match(short, /Lahore/);
assert.ok(!short.includes("our company"));
const detailed = "<p>" + "Existing specific company information. ".repeat(12) + "</p>";
assert.equal(professionalCompanyOverview({ companyName: "Example", overview: detailed }), detailed);
assert.equal(professionalCompanyOverview({ companyName: "Example", overview: short }), short);
let source = readFileSync("src/job-portal/EmployerProfile.tsx", "utf8")
  .replace(/import "\.\/employer-profile.css";/, "")
  .replace(
    /import \{ professionalCompanyOverview \} from "\.\/company-overview";/,
    `import {professionalCompanyOverview} from "${overviewUrl}";`,
  )
  .replace(
    /import \{ formatWhatsAppNumber, formatPhone \} from "\.\/personal-details";/,
    'const formatWhatsAppNumber = value => value.replace(/[^+0-9]/g, ""); const formatPhone = value => value;',
  )
  .replace(
    /import \{ RichResponsibilities \} from '\.\/ResponsibilitiesEditor';/,
    "const RichResponsibilities = ({html}) => html;",
  );
let js = compile(source)
  .replaceAll('"react/jsx-runtime"', JSON.stringify(import.meta.resolve("react/jsx-runtime")))
  .replaceAll('"react"', JSON.stringify(import.meta.resolve("react")));
const { default: Profile } = await import(data(js));
const html = renderToStaticMarkup(
  createElement(Profile, {
    profile: {
      companyName: "Example",
      contact: "+923001234567",
      whatsapp: "+923001234568",
      email: "test@example.com",
      city: "Lahore",
      country: "Pakistan",
      address: "9B Main Road",
      ntn: "",
      sector: "Recruitment",
      website: "javascript:alert(1)",
      overview: "Example is our company",
    },
    logoUrl: "",
    bannerUrl: "",
  }),
);
assert.ok(html.includes("mailto:test@example.com"));
assert.ok(html.includes("tel:+923001234567"));
assert.ok(html.includes("https://wa.me/923001234568"));
assert.ok(html.includes("<iframe"));
assert.ok(html.includes("9B%20Main%20Road%2C%20Lahore%2C%20Pakistan"));
assert.ok(!html.includes('href="javascript:'));
for (const file of ["public/.htaccess", "server.mjs"])
  assert.ok(
    readFileSync(file, "utf8").includes("frame-src https://www.google.com https://maps.google.com"),
  );
console.log(
  "PASS company profile: factual overview, preservation, idempotence, contact actions, safe website and address map embedding.",
);
