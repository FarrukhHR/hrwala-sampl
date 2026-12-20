import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
let owner = "employer-1",
  fail = false;
const calls = [];
const rows = [
  {
    id: "application-1",
    job_id: "job-1",
    candidate_id: "candidate-1",
    status: "Applied",
    kind: "profile",
    payload: {
      candidateName: "Test candidate",
      profile: { experiences: [], professions: [], skills: [] },
    },
  },
];
const storage = { getItem: () => null, setItem: () => {} };
const supabase = {
  auth: {
    getSession: async () => ({
      data: { session: owner ? { user: { id: owner } } : null },
      error: null,
    }),
  },
  from(table) {
    assert.equal(table, "hrwala_job_applications");
    const call = {};
    calls.push(call);
    const query = {
      select(value) {
        call.select = value;
        return query;
      },
      order() {
        return query;
      },
      range(start, end) {
        call.range = [start, end];
        return query;
      },
      abortSignal(signal) {
        assert.ok(signal instanceof AbortSignal);
        call.signal = true;
        return query;
      },
      returns() {
        return Promise.resolve(
          fail ? { data: null, error: { message: "Access denied" } } : { data: rows, error: null },
        );
      },
    };
    return query;
  },
};
const source = ts.transpileModule(readFileSync("src/job-portal/live-jobs.ts", "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const exports = {};
vm.runInNewContext(source, {
  exports,
  AbortSignal,
  localStorage: storage,
  sessionStorage: storage,
  require(name) {
    if (name === "../supabase") return { supabase, authStorageKey: "test-session" };
    if (name === "./shared-read")
      return { sharedRead: (_key, load) => load(), invalidateSharedReads: () => {} };
    if (name === "./personal-details") return { localToday: () => "2026-12-18" };
    throw Error(name);
  },
});
const first = await exports.loadRemoteApplications();
assert.equal(first.length, 1);
assert.equal(first[0].candidateName, "Test candidate");
assert.equal(first[0].candidateId, "candidate-1");
assert.equal(first[0].jobId, "job-1");
assert.ok(calls[0].signal);
const second = await exports.loadRemoteApplications();
assert.equal(second[0].candidateName, "Test candidate");
assert.notEqual(calls[1].select, "*");
fail = true;
await assert.rejects(exports.loadRemoteApplications(), /Access denied/);
fail = false;
owner = "";
await assert.rejects(exports.loadRemoteApplications(), /session/);
console.log(
  "Candidate full fetch, incremental hydration, timeout signal, errors and missing session passed.",
);
