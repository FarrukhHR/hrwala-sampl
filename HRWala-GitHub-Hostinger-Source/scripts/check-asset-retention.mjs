import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import ts from "typescript";
const text = await fs.readFile("scripts/retain-build-assets.ts", "utf8");
const code = ts.transpileModule(text, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { retainBuildAssets } = await import(
  "data:text/javascript;base64," + Buffer.from(code).toString("base64")
);
const root = path.resolve("tmp/pdfs/asset-retention-" + Date.now()),
  assets = path.join(root, "dist/assets");
await fs.mkdir(assets, { recursive: true });
await fs.writeFile(path.join(assets, "old-12345678.js"), "old reader");
const plugin = retainBuildAssets();
plugin.configResolved({ root, build: { outDir: "dist" } });
await plugin.buildStart();
let emitted = [];
plugin.generateBundle.call(
  { emitFile: (file) => emitted.push(file) },
  {},
  { "assets/new-87654321.js": {} },
);
assert.ok(emitted.some((file) => file.fileName === "assets/old-12345678.js"));
const manifest = emitted.find((file) => file.fileName === "assets/.build-assets.json");
assert.deepEqual(JSON.parse(manifest.source), ["assets/new-87654321.js"]);
await fs.writeFile(path.join(assets, ".build-assets.json"), manifest.source);
await fs.writeFile(path.join(assets, "new-87654321.js"), "new reader");
await plugin.buildStart();
emitted = [];
plugin.generateBundle.call(
  { emitFile: (file) => emitted.push(file) },
  {},
  { "assets/latest-abcdefgh.js": {} },
);
assert.ok(emitted.some((file) => file.fileName === "assets/new-87654321.js"));
assert.ok(!emitted.some((file) => file.fileName === "assets/old-12345678.js"));
console.log(
  "PASS deployment assets: previous chunks retained for open tabs, bounded to one generation.",
);
