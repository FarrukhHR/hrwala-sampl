import "./check-responsibilities-paste.mjs";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
const source = readFileSync(
  new URL("../src/job-portal/ResponsibilitiesEditor.tsx", import.meta.url),
  "utf8",
);
const ast = ts.createSourceFile(
  "editor.tsx",
  source,
  ts.ScriptTarget.Latest,
  true,
  ts.ScriptKind.TSX,
);
const names = [
  "alignEditorTabParagraphs",
  "sanitizeResponsibilitiesHtml",
  "richTextToPlainText",
  "escapeHtml",
];
const parts = ast.statements
  .filter(
    (node) =>
      (ts.isFunctionDeclaration(node) && names.includes(node.name?.text)) ||
      (ts.isVariableStatement(node) && node.getText(ast).includes("const HTML_TAG_RE")),
  )
  .map((node) => node.getText(ast))
  .join("\n");
const js = ts.transpileModule(parts, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { alignEditorTabParagraphs: align, sanitizeResponsibilitiesHtml: sanitize } = await import(
  "data:text/javascript;base64," + Buffer.from(js).toString("base64")
);
globalThis.window = { getComputedStyle: () => ({ fontSize: "14px" }) };
const create = document.createElement.bind(document);
document.createElement = (tag) => {
  const node = create(tag);
  if (tag === "span") node.getBoundingClientRect = () => ({ width: node.textContent.length * 3.5 });
  return node;
};
const editor = create("div");
editor.innerHTML =
  "<p>" + "&nbsp;".repeat(8) + "First line with wrapped continuation</p><p>Normal paragraph</p>";
align(editor);
const paragraph = editor.firstElementChild;
assert.equal(paragraph.getAttribute("data-tab-indent"), "2");
assert.equal(paragraph.style.paddingLeft, "2em");
assert.equal(paragraph.style.textIndent, "-2em");
assert.ok(paragraph.textContent.startsWith("\u00a0".repeat(8)));
const saved = sanitize(editor.innerHTML);
assert.match(saved, /data-tab-indent="2"/);
assert.match(saved, /padding-left:2em/);
assert.match(saved, /text-indent:-2em/);
assert.equal(editor.lastElementChild.hasAttribute("data-tab-indent"), false);
paragraph.textContent = "Indent removed using undo or deletion";
align(editor);
assert.equal(paragraph.hasAttribute("data-tab-indent"), false);
assert.doesNotMatch(
  sanitize('<p data-tab-indent="99999" style="padding-left:99999em">Unsafe indent</p>'),
  /99999/,
);
console.log(
  "Paragraph indentation checks passed: eight literal spaces align wrapped lines, survive sanitization, and clear on removal.",
);
