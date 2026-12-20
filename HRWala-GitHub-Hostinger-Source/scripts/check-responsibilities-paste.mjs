import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";
const dom = await import(
  pathToFileURL(path.join(tmpdir(), "hrwala-editor-tests/node_modules/linkedom/esm/index.js")).href
);
const { document, Node } = dom.parseHTML("<html><body></body></html>");
globalThis.document = document;
globalThis.Node = Node;
document.implementation = {
  createHTMLDocument: () => dom.parseHTML("<html><body></body></html>").document,
};
globalThis.DOMParser = class extends dom.DOMParser {
  parseFromString(text, type) {
    return super.parseFromString(
      type === "text/html" && !/<html/i.test(text) ? `<html><body>${text}</body></html>` : text,
      type,
    );
  }
};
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
  "escapeHtml",
  "richTextToPlainText",
  "sanitizeResponsibilitiesHtml",
  "normalizeResponsibilitiesHtml",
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
const { sanitizeResponsibilitiesHtml: sanitize, richTextToPlainText: plain } = await import(
  `data:text/javascript;base64,${Buffer.from(js).toString("base64")}`
);
const result = sanitize(
  '<p style="font-size:16px;font-family:Arial;color:#123456;text-align:center"><strong>Leader</strong> <em>italic</em> <u>underlined</u></p><ol type="A" start="3"><li>First</li><li>Second</li></ol>',
);
assert.match(result, /<strong>Leader/);
assert.match(result, /<em>italic/);
assert.match(result, /<u>underlined/);
assert.match(result, /16px/);
assert.match(result, /Arial/);
assert.match(result, /type="A"/);
assert.match(result, /start="3"/);
const malicious = sanitize(
  '<p onclick="alert(1)">Safe<script>alert(2)</script><img src=x onerror=alert(3)><a href="javascript:alert(4)">Link</a></p>',
);
assert(!/onclick|onerror|javascript:|<script|<img/i.test(malicious));
assert.match(malicious, /Safe/);
assert.match(malicious, /Link/);
const long = sanitize("<p>" + "x".repeat(3150) + "</p>");
assert.equal(plain(long).length, 3150);
const dashboard = readFileSync(
  new URL("../src/job-portal/CandidateDashboard.tsx", import.meta.url),
  "utf8",
);
const dashboardAst = ts.createSourceFile(
  "dashboard.tsx",
  dashboard,
  ts.ScriptTarget.Latest,
  true,
  ts.ScriptKind.TSX,
);
let validation;
function find(node) {
  if (ts.isFunctionDeclaration(node) && node.name?.text === "validateStepData")
    validation = node.getText(dashboardAst);
  ts.forEachChild(node, find);
}
find(dashboardAst);
const validator = ts.transpileModule(validation, {
  compilerOptions: { target: ts.ScriptTarget.ES2022 },
}).outputText;
const limit = Number(/RESPONSIBILITIES_MAX_CHARS = (\d+)/.exec(source)[1]);
assert.equal(limit, 3000);
const check = (value) =>
  new Function(
    "experiences",
    "expertiseEntries",
    "richTextToPlainText",
    "RESPONSIBILITIES_MAX_CHARS",
    validator + ";return validateStepData(1)",
  )([{ from: "2020-01", to: "Present" }], [{ responsibility: value, details: "" }], plain, limit);
assert.equal(check("x".repeat(3000)), null);
assert.match(check("x".repeat(3001)), /1 character/);
assert.match(check(long), /150 characters/);
console.log(
  "Responsibilities tests passed: rich paste retained, 3000 allowed, 3001 blocked, excess count correct.",
);
