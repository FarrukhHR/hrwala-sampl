import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";
const source = await readFile("src/job-portal/HomeCandidatePanels.tsx", "utf8");
const ast = ts.createSourceFile(
  "HomeCandidatePanels.tsx",
  source,
  ts.ScriptTarget.Latest,
  true,
  ts.ScriptKind.TSX,
);
let batch;
function visit(node) {
  if (ts.isFunctionDeclaration(node) && node.name?.text === "sliceCollectionBatch") batch = node;
  ts.forEachChild(node, visit);
}
visit(ast);
assert.ok(batch);
const code = ts.transpileModule(batch.getText(ast), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { pick } = await import(
  "data:text/javascript;base64," +
    Buffer.from(
      "export function pick(pool,tick){const collectionTick=tick;" +
        code +
        "return sliceCollectionBatch(pool,3,tick)}",
    ).toString("base64")
);
for (const count of [0, 1, 2, 3, 4, 7, 10]) {
  const pool = Array.from({ length: count }, (_, i) => i);
  const seen = new Set();
  for (let tick = 0; tick < Math.max(1, Math.ceil(count / 3)); tick++) {
    const rows = pick(pool, tick);
    assert.equal(rows.length, Math.min(count, 3));
    assert.equal(new Set(rows).size, rows.length);
    rows.forEach((id) => seen.add(id));
    if (count <= 3) assert.deepEqual(rows, pool);
  }
  assert.equal(seen.size, count);
  assert.deepEqual(pick(pool, Math.ceil(count / 3)), pick(pool, 0));
}
console.log(
  "Home rotation passed: small lists stay stable, three-card batches, all records reached, tail fill without duplicates and wraparound.",
);
