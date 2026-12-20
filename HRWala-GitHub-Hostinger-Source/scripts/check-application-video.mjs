import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";
let calls = [];
let rows = [{ object_key: "profile", deleted: false, path: "candidate/video/current" }];
let candidateId = "candidate";
globalThis.__videoTest = {
  supabase: {
    from: () => ({
      select: () => ({
        eq: (key, value) => ({
          maybeSingle: async () => {
            calls.push(["lookup", value]);
            return { data: { candidate_id: candidateId }, error: null };
          },
        }),
      }),
    }),
  },
  listMedia: async (id, kind) => {
    calls.push([id, kind]);
    return rows;
  },
  signedVideoUrl: async (path) => {
    calls.push(["sign", path]);
    return "fresh-authorized-url";
  },
};
const source = fs
  .readFileSync("src/job-portal/application-video.ts", "utf8")
  .replace(/^import .*;\r?$/gm, "");
const js = ts.transpileModule(
  "const {supabase,listMedia,signedVideoUrl}=globalThis.__videoTest;" + source,
  { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } },
).outputText;
const { loadApplicationVideo } = await import(
  "data:text/javascript;base64," + Buffer.from(js).toString("base64")
);
const app = {
  id: "application",
  candidateId: "candidate",
  remote: true,
  profile: { draft: {}, videoUrl: "expired-snapshot" },
};
assert.equal(await loadApplicationVideo(app), "fresh-authorized-url");
assert.deepEqual(calls, [
  ["candidate", "video"],
  ["sign", "candidate/video/current"],
]);
calls = [];
assert.equal(
  await loadApplicationVideo({ ...app, candidateId: undefined }),
  "fresh-authorized-url",
);
assert.equal(calls[0][0], "lookup");
rows = [{ object_key: "profile", deleted: true, path: "candidate/video/removed" }];
assert.equal(await loadApplicationVideo(app), undefined);
assert.equal(
  await loadApplicationVideo({ ...app, candidateId: undefined, remote: false }),
  "expired-snapshot",
);
console.log(
  "PASS applicant video: current authorized media, legacy application ID lookup, removed-video tombstones and no employer cache reuse.",
);
