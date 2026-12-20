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
let handler;
function find(node) {
  if (ts.isVariableDeclaration(node) && node.name.getText(ast) === "handleKeyDown")
    handler = node.initializer.getText(ast);
  ts.forEachChild(node, find);
}
find(ast);
const js = ts.transpileModule(`const handle=${handler};`, {
  compilerOptions: { target: ts.ScriptTarget.ES2022 },
}).outputText;
function press({
  readOnly = false,
  shiftKey = false,
  ctrlKey = false,
  metaKey = false,
  altKey = false,
  native = true,
} = {}) {
  const result = { prevented: false, emits: 0, inserted: "", deleted: false, caret: false };
  const range = {
    commonAncestorContainer: {},
    collapsed: false,
    deleteContents() {
      result.deleted = true;
    },
    insertNode(node) {
      result.inserted = node.textContent;
    },
    setStartAfter() {
      result.caret = true;
    },
    collapse() {},
  };
  const window = {
    getSelection: () => ({
      rangeCount: 1,
      getRangeAt: () => range,
      removeAllRanges() {},
      addRange() {},
    }),
  };
  const document = {
    execCommand(command, ui, html) {
      if (native) result.inserted = html;
      return native;
    },
    createTextNode: (value) => ({ textContent: value }),
  };
  new Function("readOnly", "editorRef", "window", "document", "emitChange", js + "return handle;")(
    readOnly,
    { current: { contains: () => true } },
    window,
    document,
    () => result.emits++,
  )({
    key: "Tab",
    shiftKey,
    ctrlKey,
    metaKey,
    altKey,
    preventDefault() {
      result.prevented = true;
    },
  });
  return result;
}
assert.equal(press().inserted, "&nbsp;".repeat(8));
assert.equal(press().emits, 1);
for (const args of [
  { readOnly: true },
  { shiftKey: true },
  { ctrlKey: true },
  { metaKey: true },
  { altKey: true },
]) {
  assert.equal(press(args).prevented, false);
  assert.equal(press(args).emits, 0);
}
const fallback = press({ native: false });
assert.equal(fallback.inserted, "\u00a0".repeat(8));
assert.equal(fallback.deleted, true);
assert.equal(fallback.caret, true);
console.log(
  "Editor Tab checks passed: eight preserved spaces, one update, fallback caret, read-only and modified Tab navigation.",
);
