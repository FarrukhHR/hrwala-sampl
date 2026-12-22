import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";
const source = await readFile("src/job-portal/public-candidates.ts", "utf8");
let requests = [];
const fixture = Array.from({ length: 30 }, (_, i) => ({
  id: String(i),
  payload: { fullName: "Candidate " + i, email: "SECRET" },
  photo_data: "",
}));
globalThis.__publicTestClient = {
  rpc(name, args) {
    assert.equal(name, "hrwala_public_candidate_cards");
    requests.push(args);
    const q = {
      abortSignal() {
        return q;
      },
      then(resolve) {
        return Promise.resolve({
          data: fixture.slice(args.p_offset, args.p_offset + args.p_limit),
          error: null,
        }).then(resolve);
      },
    };
    return q;
  },
};
const compiled = ts.transpileModule(source.replace(/^import .*;\r?\n/gm, ""), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const mod = await import(
  "data:text/javascript;base64," +
    Buffer.from(
      "const publicDirectoryClient=globalThis.__publicTestClient; const buildCandidateRecord=(id,payload)=>({id,...payload});\n" +
        compiled,
    ).toString("base64")
);
assert.equal((await mod.listPublicCandidateCards(undefined, undefined, { limit: 3 })).length, 3);
assert.deepEqual(requests, [{ p_limit: 3, p_offset: 0 }]);
requests = [];
const all = await mod.listPublicCandidateCards();
assert.equal(all.length, 30);
assert.equal(all[0].email, undefined);
assert.deepEqual(requests, [
  { p_limit: 24, p_offset: 0 },
  { p_limit: 100, p_offset: 24 },
]);
requests = [];
const pages = [];
const progressive = await mod.listPublicCandidateCards(
  undefined,
  (rows) => pages.push(rows.length),
  { initialPageSize: 3 },
);
assert.equal(progressive.length, 30);
assert.deepEqual(pages, [3, 30]);
assert.deepEqual(requests, [
  { p_limit: 3, p_offset: 0 },
  { p_limit: 100, p_offset: 3 },
]);
assert.deepEqual(await mod.listPublicCandidateCards(AbortSignal.abort()), []);
console.log("Public loader passed: preview limit, pagination, private-field allowlist and abort.");
const config = await readFile("src/supabase.tsx", "utf8");
const key = config.match(/sb_publishable_[\w-]+/)[0];
const response = await fetch(
  "https://tuoefnaaroqhguyuwson.supabase.co/rest/v1/rpc/hrwala_public_candidate_cards",
  {
    method: "POST",
    headers: { apikey: key, "Content-Type": "application/json" },
    body: JSON.stringify({ p_limit: 3, p_offset: 0 }),
  },
);
assert.equal(response.status, 200);
const cards = await response.json();
assert.ok(Array.isArray(cards));
const allowed = new Set([
  "fullName",
  "city",
  "headline",
  "sector",
  "experienceYears",
  "availability",
  "education",
  "certifications",
  "skills",
]);
for (const card of cards) for (const k of Object.keys(card.payload)) assert.ok(allowed.has(k));
console.log("Live anonymous RPC passed: " + cards.length + " summary cards, approved fields only.");
