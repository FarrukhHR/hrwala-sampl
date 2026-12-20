import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
const compile = (source) =>
  ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
const url = (source) =>
  "data:text/javascript;base64," + Buffer.from(compile(source)).toString("base64");
const sharedUrl = url(readFileSync("src/job-portal/shared-read.ts", "utf8"));
const { sharedRead, invalidateSharedReads } = await import(sharedUrl);
let calls = 0;
await Promise.all(
  Array.from({ length: 20 }, () =>
    sharedRead("parallel", async () => {
      calls++;
      await new Promise((r) => setTimeout(r, 5));
      return 1;
    }),
  ),
);
assert.equal(calls, 1);
let releaseOld;
const old = sharedRead("invalidate", () => new Promise((r) => (releaseOld = r)));
await Promise.resolve();
invalidateSharedReads("invalidate");
const fresh = sharedRead("invalidate", async () => 2, 1000);
assert.equal(await fresh, 2);
releaseOld(1);
await old;
assert.equal(await sharedRead("invalidate", async () => 3, 1000), 2);
let owner = "one",
  queries = [],
  database = {
    one: [
      {
        id: "a",
        job_id: "job-a",
        status: "Applied",
        kind: "profile",
        cv_path: null,
        payload: { jobTitle: "Analyst", profile: { draft: { fullName: "Example" } } },
      },
    ],
    two: [],
  };
globalThis.window = new EventTarget();
globalThis.mockSupabase = {
  auth: {
    async getSession() {
      return { data: { session: owner ? { user: { id: owner } } : null } };
    },
  },
  from(table) {
    let fields = "*",
      ids,
      offset = 0;
    return {
      select(value) {
        fields = value;
        return this;
      },
      eq() {
        return this;
      },
      order() {
        return this;
      },
      range(value) {
        offset = value;
        return this;
      },
      in(key, value) {
        ids = value;
        return this;
      },
      returns() {
        return this;
      },
      then(resolve, reject) {
        queries.push({ table, fields, ids });
        const source =
          table === "hrwala_jobs"
            ? offset
              ? []
              : [
                  {
                    id: "public-job",
                    status: "Open",
                    payload: {
                      jobTitle: "Public role",
                      companyName: "Example",
                      location: "Lahore",
                    },
                  },
                ]
            : database[owner];
        const rows = (source || [])
          .filter((row) => !ids || ids.includes(row.id))
          .map((row) =>
            fields === "*"
              ? { ...row }
              : {
                  id: row.id,
                  job_id: row.job_id,
                  status: row.status,
                  kind: row.kind,
                  cv_path: row.cv_path,
                },
          );
        return Promise.resolve({ data: rows, error: null }).then(resolve, reject);
      },
    };
  },
};
let source = readFileSync("src/job-portal/live-jobs.ts", "utf8")
  .replace('import { localToday } from "./personal-details";', 'const localToday=()=>"2026-12-12";')
  .replace('import { supabase } from "../supabase";', "const supabase=globalThis.mockSupabase;")
  .replace('"./shared-read"', JSON.stringify(sharedUrl));
const { loadRemoteApplications, listPublicJobs, JOBS_EVENT } = await import(url(source));
const initial = await Promise.all(Array.from({ length: 8 }, () => loadRemoteApplications()));
assert.equal(queries.length, 1);
assert.ok(initial.every((rows) => rows === initial[0]));
database.one[0].status = "Viewed";
const updated = await loadRemoteApplications();
assert.equal(queries[1].fields, "id,job_id,status,kind,cv_path");
assert.equal(updated[0].status, "Viewed");
assert.equal(updated[0].profile, initial[0][0].profile);
assert.equal(
  await loadRemoteApplications(),
  updated,
  "Unchanged polling should not rerender whole lists",
);
database.one.push({
  id: "b",
  job_id: "job-b",
  status: "Applied",
  kind: "profile",
  cv_path: null,
  payload: { jobTitle: "New role", profile: { draft: { fullName: "Second example" } } },
});
const expanded = await loadRemoteApplications();
assert.equal(expanded.length, 2);
assert.deepEqual(queries.at(-1).ids, ["b"]);
database.one = database.one.filter((row) => row.id === "b");
assert.equal((await loadRemoteApplications()).length, 1);
owner = "two";
assert.deepEqual(await loadRemoteApplications(), []);
owner = "";
assert.deepEqual(await loadRemoteApplications(), []);
const publicBefore = queries.filter((q) => q.table === "hrwala_jobs").length;
await Promise.all(Array.from({ length: 6 }, () => listPublicJobs()));
assert.equal(queries.filter((q) => q.table === "hrwala_jobs").length - publicBefore, 1);
await listPublicJobs();
assert.equal(queries.filter((q) => q.table === "hrwala_jobs").length - publicBefore, 1);
window.dispatchEvent(new Event(JOBS_EVENT));
await listPublicJobs();
assert.equal(queries.filter((q) => q.table === "hrwala_jobs").length - publicBefore, 2);
let downloads = 0;
globalThis.mockMedia = {
  async mediaAccount() {
    return { id: "one" };
  },
  async listMedia(id, kind) {
    return kind === "cv-index"
      ? [{ id: "marker" }]
      : [
          { file_name: "first.pdf", deleted: false },
          { file_name: "second.docx", deleted: false },
        ];
  },
  async downloadMedia(row) {
    downloads++;
    return new File(["content"], row.file_name);
  },
  uploadMedia() {},
  deleteMedia() {},
  saveMedia() {},
};
source = readFileSync("src/job-portal/candidate-cv-storage.ts", "utf8").replace(
  /^import \{[^\n]*\} from "\.\/account-media";?$/m,
  "const {mediaAccount,listMedia,uploadMedia,downloadMedia,deleteMedia,saveMedia}=globalThis.mockMedia;",
);
const { readCandidateCvChoices, resolveCandidateCv } = await import(url(source));
const choices = await readCandidateCvChoices("example@example.com");
assert.equal(choices.length, 2);
assert.equal(downloads, 0);
assert.equal((await resolveCandidateCv(choices[1])).name, "second.docx");
assert.equal(downloads, 1);
await resolveCandidateCv({ name: "upload.pdf", file: new File(["upload"], "upload.pdf") });
assert.equal(downloads, 1);
console.log(
  "Loading performance passed: 8 application reads share 1 request; status refresh excludes CV/profile payload; unchanged lists keep identity; new rows fetch only missing profiles; public jobs reuse one request; account data stays isolated; saved-CV names download 0 files and attaching a CV downloads only 1.",
);
