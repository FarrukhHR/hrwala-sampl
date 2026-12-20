import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
const js = ts.transpileModule(
  readFileSync(new URL("../src/job-portal/profile-pdf-pagination.ts", import.meta.url), "utf8"),
  { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } },
).outputText;
const { paginateProfile: pages } = await import(
  "data:text/javascript;base64," + Buffer.from(js).toString("base64")
);
assert.deepEqual(pages(100, 100, []), [{ start: 0, end: 100 }]);
assert.deepEqual(pages(200, 100, []), [
  { start: 0, end: 100 },
  { start: 100, end: 200 },
]);
// Moving an entry also moves its preceding heading; repeat the protection check.
assert.equal(
  pages(240, 100, [
    { top: 80, bottom: 110 },
    { top: 65, bottom: 90 },
  ])[0].end,
  65,
);
// A very long section may span pages, but its text lines are never cut.
const regions = [
  { top: 0, bottom: 500 },
  ...Array.from({ length: 25 }, (_, i) => ({ top: i * 20, bottom: i * 20 + 16 })),
];
const slices = pages(500, 97, regions);
assert.equal(slices[0].start, 0);
assert.equal(slices.at(-1).end, 500);
for (let i = 0; i < slices.length; i++) {
  assert.ok(slices[i].end > slices[i].start);
  assert.ok(slices[i].end - slices[i].start <= 97);
  if (i) assert.equal(slices[i - 1].end, slices[i].start);
  assert.ok(!regions.slice(1).some((row) => row.top < slices[i].end && row.bottom > slices[i].end));
}
assert.deepEqual(pages(0, 100, []), []);
console.log(
  "Profile pagination passed: heading chains, oversized sections, intact text lines, contiguous pages and no blank trailing page.",
);
