import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
const source = readFileSync(
  new URL("../src/job-portal/CandidateDashboard.tsx", import.meta.url),
  "utf8",
);
const ast = ts.createSourceFile(
  "dashboard.tsx",
  source,
  ts.ScriptTarget.Latest,
  true,
  ts.ScriptKind.TSX,
);
const functions = ast.statements
  .filter(
    (node) =>
      ts.isFunctionDeclaration(node) &&
      ["DurationInput", "ExperienceDate"].includes(node.name?.text),
  )
  .map((node) => node.getText(ast))
  .join("\n");
const compiled = ts.transpileModule(functions, {
  compilerOptions: { jsx: ts.JsxEmit.React, target: ts.ScriptTarget.ES2022 },
}).outputText;
const React = {
  createElement: (type, props, ...children) => ({ type, props: { ...props, children } }),
};
const { DurationInput, ExperienceDate } = new Function(
  "React",
  compiled + ";return {DurationInput,ExperienceDate};",
)(React);
globalThis.requestAnimationFrame = (callback) => callback();
globalThis.document = { activeElement: null };
function edit(value, raw, cursor = raw.length) {
  let changed;
  const input = {
    value: raw,
    selectionStart: cursor,
    setSelectionRange(start) {
      this.selectionStart = start;
    },
  };
  document.activeElement = input;
  DurationInput({
    value,
    onChange: (value) => (changed = value),
    name: "duration",
    label: "Duration",
  }).props.onChange({ currentTarget: input });
  return { changed, cursor: input.selectionStart };
}
assert.deepEqual(edit("", "1"), { changed: "1 Year", cursor: 1 });
assert.deepEqual(edit("1Year", "12Year", 2), { changed: "12 Years", cursor: 2 });
assert.deepEqual(edit("1Year", "1Year2"), { changed: "1 Year 2 Months", cursor: 8 });
assert.equal(edit("1Year2Months", "1Year1Months", 6).changed, "1 Year 1 Month");
assert.equal(edit("1Year", "1Year12").changed, undefined);
assert.equal(edit("1Year", "").changed, "");
let moved;
DurationInput({
  value: "1Year2Months",
  onChange() {},
  name: "duration",
  label: "Duration",
}).props.onKeyDown({
  key: "Backspace",
  currentTarget: {
    value: "1Year2Months",
    selectionStart: 11,
    selectionEnd: 11,
    setSelectionRange(start) {
      moved = start;
    },
  },
});
assert.equal(moved, 6);
assert.deepEqual(edit("1 Year", "1 Year2"), { changed: "1 Year 2 Months", cursor: 8 });
assert.equal(
  DurationInput({ value: "1Year2Months", name: "d", label: "d", onChange() {} }).props.value,
  "1 Year 2 Months",
);
assert.equal(
  DurationInput({ value: "1 Year 2 Months", name: "d", label: "d", onChange() {} }).props.value,
  "1 Year 2 Months",
);
let spacedMoved;
DurationInput({
  value: "1 Year 2 Months",
  onChange() {},
  name: "duration",
  label: "Duration",
}).props.onKeyDown({
  key: "Backspace",
  currentTarget: {
    value: "1 Year 2 Months",
    selectionStart: 15,
    selectionEnd: 15,
    setSelectionRange(start) {
      spacedMoved = start;
    },
  },
});
assert.equal(spacedMoved, 8);
const date = ExperienceDate({
  value: "2023-09",
  minimum: "2022-01",
  label: "To",
  name: "to",
  onChange() {},
});
const dateInput = date.props.children.find((child) => child.type === "input");
assert.equal(dateInput.props.type, "month");
assert.equal(dateInput.props.min, "2022-01");
assert.equal(dateInput.props.value, "2023-09");
assert.equal(date.props.children.filter((child) => child.type === "input").length, 1);
console.log(
  "Profile controls passed: automatic spaced duration units, multi-digit editing, month limits, clearing, backspace and single month/year date fields.",
);
