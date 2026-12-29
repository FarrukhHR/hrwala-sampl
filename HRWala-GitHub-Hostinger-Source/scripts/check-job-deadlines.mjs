import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
function load(
  path,
  require = () => {
    throw Error("Unexpected import");
  },
) {
  const exports = {};
  vm.runInNewContext(
    ts.transpileModule(readFileSync(path, "utf8"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    }).outputText,
    {
      exports,
      require,
      Intl,
      Date,
      localStorage: { getItem: () => null, setItem: () => {} },
      sessionStorage: { getItem: () => null },
      DOMException,
    },
  );
  return exports;
}
const { visibleJobDeadline } = load("src/job-portal/job-deadline.ts");
const now = new Date("2026-12-29T12:00:00Z");
assert.equal(visibleJobDeadline("2026-12-28", now), "");
assert.equal(visibleJobDeadline("2026-12-29", now), "2026-12-29");
assert.equal(visibleJobDeadline("2027-01-01", now), "2027-01-01");
assert.equal(visibleJobDeadline("", now), "");
assert.equal(visibleJobDeadline("2026-12-29", new Date("2026-12-29T19:01:00Z")), "");
let status;
const query = {
  select() {
    return this;
  },
  eq(k, v) {
    if (k === "status") status = v;
    return this;
  },
  order() {
    return this;
  },
  range() {
    return Promise.resolve({
      data: [
        { id: "past", status: "Open", payload: { timeline: "2020-01-01", jobTitle: "Designer" } },
      ],
      error: null,
    });
  },
};
const jobs = load("src/job-portal/live-jobs.ts", (name) => {
  if (name === "../supabase") return { supabase: { from: () => query } };
  if (name === "./shared-read")
    return { sharedRead: (_key, fn) => fn(), invalidateSharedReads: () => {} };
  throw Error(name);
});
const result = await jobs.listPublicJobs();
assert.equal(status, "Open");
assert.equal(result.length, 1);
assert.equal(result[0].id, "past");
const seo = load("src/job-portal/job-seo.ts", (name) =>
  name.includes("job-deadline")
    ? { visibleJobDeadline }
    : { jobTypeLabel: (x) => x, salaryPeriodFromValue: () => "" },
);
assert.equal(
  seo.jobSchema({ jobTitle: "Designer", timeline: "2020-01-01", postedAt: "2020-01-01" })
    .validThrough,
  undefined,
);
console.log(
  "Expired published jobs stay listed; open-status filter, deadline dates, Pakistan midnight and SEO checks passed.",
);
