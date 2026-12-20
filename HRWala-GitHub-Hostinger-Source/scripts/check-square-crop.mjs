import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
const api = {};
const code = ts.transpileModule(readFileSync("src/job-portal/square-crop.ts", "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
vm.runInNewContext(code, { exports: api, Math });
const { initialSquareCrop, zoomSquareCrop } = api;
// Portrait fallback preserves the top of the original instead of removing the head.
assert.equal(initialSquareCrop(800, 1600).y, 0);
// Logos retain a centered crop rather than portrait framing.
assert.equal(initialSquareCrop(800, 1600, undefined, false).y, 400);
for (const [width, height, face] of [
  [800, 1600, { x: 200, y: 100, width: 280, height: 320 }],
  [1200, 1900, { x: 700, y: 650, width: 260, height: 320 }],
  [1800, 1000, { x: 1300, y: 150, width: 250, height: 350 }],
]) {
  const crop = initialSquareCrop(width, height, face);
  assert.ok(crop.x >= 0 && crop.y >= 0);
  assert.ok(crop.x + crop.side <= width && crop.y + crop.side <= height);
  assert.ok(crop.x <= face.x && crop.x + crop.side >= face.x + face.width);
  assert.ok(crop.y <= Math.max(0, face.y - face.height * 0.5), "Keep space above hair");
  assert.ok(crop.y + crop.side >= face.y + face.height, "Keep chin in frame");
  const enlarged = zoomSquareCrop(crop, width, height, 2);
  assert.equal(enlarged.side, crop.side / 2);
  const reset = zoomSquareCrop(enlarged, width, height, 1);
  assert.equal(reset.side, Math.min(width, height));
  assert.ok(
    reset.x >= 0 && reset.y >= 0 && reset.x + reset.side <= width && reset.y + reset.side <= height,
  );
}
console.log(
  "PASS: portrait headroom, centered logos, face bounds, zoom limits and square export geometry.",
);
