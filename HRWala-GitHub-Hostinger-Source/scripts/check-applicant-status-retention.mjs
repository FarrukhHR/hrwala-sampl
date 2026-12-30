import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
function functions(file, names) {
  const text = readFileSync(file, "utf8"),
    ast = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX),
    out = [];
  function visit(n) {
    if (ts.isFunctionDeclaration(n) && names.includes(n.name?.text))
      out.push(n.getText(ast).replace(/^export /, ""));
    ts.forEachChild(n, visit);
  }
  visit(ast);
  return ts.transpileModule(out.join("\n"), { compilerOptions: { target: ts.ScriptTarget.ES2022 } })
    .outputText;
}
const filterCode = functions("src/job-portal/EmployerCandidates.tsx", [
  "matchesAtsFilters",
  "matchesNumericRange",
]);
const rawMatches = new Function("educationRank", filterCode + ";return matchesAtsFilters;")({});
const matches = (app, filters, selection) =>
  rawMatches(app, { keywords: "", ...filters }, selection);
const app = {
  id: "a",
  jobId: "j",
  jobTitle: "Manager",
  status: "Applied",
  candidateHeadline: "",
  candidateCity: "Lahore",
  profile: { experiences: [], professions: [], skills: [], certifications: [], license: "" },
};
for (const status of ["Applied", "Viewed", "Shortlisted", "Interviewed", "Hired", "Rejected"]) {
  assert.equal(matches({ ...app, status }, {}, { jobId: "j", jobTitle: "Manager" }), true);
  assert.equal(
    matches(
      { ...app, status },
      {},
      { jobId: "j", jobTitle: "Manager", newOnly: true, applicationIds: ["a"] },
    ),
    true,
  );
  assert.equal(
    matches(
      { ...app, status },
      {},
      { jobId: "other", jobTitle: "Manager", newOnly: true, applicationIds: ["a"] },
    ),
    false,
  );
}
assert.equal(
  matches({ ...app, id: "other" }, {}, { jobId: "j", newOnly: true, applicationIds: ["a"] }),
  false,
);
assert.equal(matches(app, { city: "Karachi" }, { jobId: "j" }), false);
const liveCode = functions("src/job-portal/live-jobs.ts", [
  "loadRemoteApplications",
  "setRemoteApplicationStatus",
]);
const sharedCode = ts.transpileModule(
  readFileSync("src/job-portal/shared-read.ts", "utf8").replaceAll("export ", ""),
  { compilerOptions: { target: ts.ScriptTarget.ES2022 } },
).outputText;
const shared = new Function(sharedCode + ";return {sharedRead,invalidateSharedReads};")();
let reads = 0,
  resolveRead;
let databaseStatus = "Applied";
const writes = [],
  events = [];
const env = {
  ...shared,
  applicationOwner: "owner",
  applicationRows: [app],
  applicationRequestVersion: 0,
  applicationStatusWrites: new Map(),
  AbortSignal,
  applicationFromRow: () => {
    throw Error("Unexpected full profile fetch");
  },
  writeCachedRemoteApplications: (owner, rows) => (env.cached = rows),
  window: { dispatchEvent: (e) => events.push(e.type) },
  CustomEvent: class {
    constructor(type) {
      this.type = type;
    }
  },
  supabase: {
    auth: { getSession: async () => ({ data: { session: { user: { id: "owner" } } } }) },
    from: () => ({
      select: () => ({
        order() {
          return this;
        },
        range() {
          return this;
        },
        abortSignal() {
          return this;
        },
        returns: () => {
          reads++;
          return reads === 1
            ? new Promise((r) => (resolveRead = r))
            : Promise.resolve({
                data: [{ id: "a", job_id: "j", status: databaseStatus }],
                error: null,
              });
        },
      }),
      update: ({ status }) => ({
        eq: () => ({
          select: async () => {
            databaseStatus = status;
            writes.push(status);
            return { data: [{ id: "a" }] };
          },
        }),
      }),
    }),
  },
};
const api = new Function(
  "env",
  `with(env){${liveCode};return {loadRemoteApplications,setRemoteApplicationStatus}}`,
)(env);
const stale = api.loadRemoteApplications();
while (!resolveRead) await new Promise((r) => setTimeout(r, 0));
await api.setRemoteApplicationStatus("a", "Viewed");
resolveRead({ data: [{ id: "a", job_id: "j", status: "Applied" }], error: null });
assert.equal((await stale)[0].status, "Viewed");
assert.equal(env.cached[0].status, "Viewed");
await Promise.all([
  api.setRemoteApplicationStatus("a", "Viewed"),
  api.setRemoteApplicationStatus("a", "Shortlisted"),
]);
assert.deepEqual(writes.slice(-2), ["Viewed", "Shortlisted"]);
assert.equal(env.applicationRows[0].status, "Shortlisted");
assert.equal(env.applicationStatusWrites.size, 0);
const failedEnv = {
  ...env,
  applicationStatusWrites: new Map(),
  supabase: {
    from: () => ({
      update: () => ({
        eq: () => ({ select: async () => ({ data: null, error: { message: "offline" } }) }),
      }),
    }),
  },
};
const failing = new Function("env", `with(env){${liveCode};return setRemoteApplicationStatus}`)(
  failedEnv,
);
await assert.rejects(failing("a", "Rejected"));
assert.equal(failedEnv.applicationRows[0].status, "Shortlisted");
console.log(
  "PASS: all applicant statuses stay in selected job/batch, other jobs stay excluded, ATS filters remain functional, stale reads cannot undo status, rapid writes stay ordered, failed saves preserve applicants.",
);
