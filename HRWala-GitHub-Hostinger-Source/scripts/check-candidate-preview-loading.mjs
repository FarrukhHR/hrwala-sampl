import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

// Exercise the production pagination function with a simulated viewer-authorized query.
const source = await readFile("src/job-portal/live-candidates.ts", "utf8");
const ast = ts.createSourceFile("live-candidates.ts", source, ts.ScriptTarget.Latest, true);
const fn = ast.statements.find(
  (node) => ts.isFunctionDeclaration(node) && node.name?.text === "listCandidateDirectory",
);
assert.ok(fn);
let data = [],
  calls = [];
globalThis.__previewTestDb = {
  from(table) {
    assert.equal(table, "hrwala_employee_directory");
    let range;
    const query = {
      select() {
        return query;
      },
      eq() {
        return query;
      },
      order() {
        return query;
      },
      range(from, to) {
        range = [from, to];
        return query;
      },
      abortSignal() {
        return query;
      },
      then(resolve, reject) {
        calls.push(range);
        return Promise.resolve({ data: data.slice(range[0], range[1] + 1), error: null }).then(
          resolve,
          reject,
        );
      },
    };
    return query;
  },
};
const { outputText } = ts.transpileModule(fn.getText(ast), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const fixture = `const supabase = globalThis.__previewTestDb;
const buildCandidateRecord = (id, payload) => payload.fullName ? { id, ...payload } : null;
${outputText}`;
const { listCandidateDirectory } = await import(
  `data:text/javascript;base64,${Buffer.from(fixture).toString("base64")}`
);
const rows = () =>
  Array.from({ length: 30 }, (_, i) => ({
    id: String(i),
    payload: { fullName: `Candidate ${i}`, profileComplete: true },
  }));
data = rows();
assert.equal((await listCandidateDirectory(undefined, undefined, { limit: 3 })).length, 3);
assert.deepEqual(calls, [[0, 2]], "Homepage must fetch only three rows and stop, including photos");
calls = [];
const pages = [];
assert.equal(
  (await listCandidateDirectory(undefined, (page) => pages.push(page.length))).length,
  30,
);
assert.deepEqual(
  calls,
  [
    [0, 23],
    [24, 123],
  ],
  "Search Candidates must still retrieve the full directory",
);
assert.deepEqual(pages, [24, 30]);
data = rows();
data[0].payload.fullName = "";
data[1].payload.fullName = "";
calls = [];
assert.equal((await listCandidateDirectory(undefined, undefined, { limit: 3 })).length, 3);
assert.deepEqual(
  calls,
  [
    [0, 2],
    [3, 4],
  ],
  "Invalid profiles must not leave the preview unnecessarily empty",
);
calls = [];
const abort = new AbortController();
abort.abort();
assert.deepEqual(await listCandidateDirectory(abort.signal, undefined, { limit: 3 }), []);
assert.deepEqual(calls, [], "Unmounted panels must not start requests");
assert.deepEqual(await listCandidateDirectory(undefined, undefined, { limit: 0 }), []);
console.log(
  "Candidate preview: three-row request, full-directory compatibility, incomplete profiles and abort passed.",
);
delete globalThis.__previewTestDb;
