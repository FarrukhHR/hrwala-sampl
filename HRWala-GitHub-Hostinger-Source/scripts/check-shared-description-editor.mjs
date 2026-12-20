import "./check-responsibilities-paste.mjs";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
function compile(file) {
  let js = ts.transpileModule(readFileSync(new URL(file, import.meta.url), "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
  js = js.replace(/^import ["'].*\.css["'];?\s*$/gm, "");
  const columns = ts.transpileModule(
    readFileSync(new URL("../src/job-portal/rich-text-year-columns.ts", import.meta.url), "utf8"),
    { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } },
  ).outputText;
  js = js.replace(
    '"./rich-text-year-columns"',
    JSON.stringify("data:text/javascript;base64," + Buffer.from(columns).toString("base64")),
  );
  for (const name of ["react/jsx-runtime", "react"])
    js = js.replaceAll('"' + name + '"', JSON.stringify(import.meta.resolve(name)));
  return js;
}
const editorUrl =
  "data:text/javascript;base64," +
  Buffer.from(compile("../src/job-portal/ResponsibilitiesEditor.tsx")).toString("base64");
const { default: Editor } = await import(editorUrl);
const render = (props) =>
  renderToStaticMarkup(
    createElement(Editor, {
      name: "description",
      value: "x".repeat(3150),
      onChange() {},
      ...props,
    }),
  );
const job = render({ label: "Role Description", guidance: "", maxChars: 5000, required: true });
assert.ok(job.includes("3150/5000"));
assert.ok(job.includes("Role Description formatting"));
assert.ok(job.includes('required=""'));
assert.ok(!job.includes('aria-invalid="true"'));
const cv = render({ label: "Executive Profile", hideLabel: true, guidance: "", maxChars: null });
assert.ok(cv.includes("resp-editor-hidden-label"));
assert.ok(!cv.includes("/3000"));
assert.ok(!cv.includes('aria-invalid="true"'));
const experience = render({});
assert.ok(experience.includes("3150/3000"));
assert.ok(experience.includes('aria-invalid="true"'));
let copyJs = compile("../src/job-portal/CvProfileContent.tsx").replace(
  /["']\.\/ResponsibilitiesEditor["']/g,
  () => JSON.stringify(editorUrl),
);
const { default: Copy } = await import(
  "data:text/javascript;base64," + Buffer.from(copyJs).toString("base64")
);
const rich = renderToStaticMarkup(
  createElement(Copy, {
    title: "Summary",
    text: "<p><strong>Team leadership</strong></p><ul><li>Trained staff</li></ul><script>alert(1)</script>",
  }),
);
assert.ok(rich.includes("<strong>Team leadership</strong>"));
assert.ok(rich.includes("<li>Trained staff</li>"));
assert.ok(!rich.includes("<script"));
const optionsUrl =
  "data:text/javascript;base64," +
  Buffer.from(compile("../src/job-portal/option-search.ts")).toString("base64");
let sectionJs = compile("../src/job-portal/CvSectionEditor.tsx")
  .replace(/["']\.\/ResponsibilitiesEditor["']/g, () => JSON.stringify(editorUrl))
  .replace(/["']\.\/option-search["']/g, () => JSON.stringify(optionsUrl));
const { default: Section } = await import(
  "data:text/javascript;base64," + Buffer.from(sectionJs).toString("base64")
);
const cvSection = renderToStaticMarkup(
  createElement(Section, {
    first: true,
    section: {
      id: "summary",
      title: "Executive Profile",
      fields: [{ id: "summary-text", label: "Details", value: "Short summary", multiline: false }],
    },
    onChange() {},
    onRemove() {},
  }),
);
assert.ok(!cvSection.includes(">Details</label>"));
assert.ok(cvSection.includes('role="toolbar"'));
assert.ok(cvSection.includes("Executive Profile formatting"));
console.log(
  "Shared editor checks passed: labels, optional limits, required validation, preserved 3000/5000 limits and safe formatted CV rendering.",
);

const overview = render({ label: "Company overview", fixedFontSize: "12px", maxChars: null });
assert.ok(overview.includes("resp-fixed-font"));
assert.ok(!overview.includes('aria-label="Font size"'));
assert.ok(overview.includes("Bold (Ctrl+B)"));
assert.ok(overview.includes("Bullets"));
console.log(
  "Company overview fixed-font check passed: no font-size selector; bold and bullets retained.",
);
