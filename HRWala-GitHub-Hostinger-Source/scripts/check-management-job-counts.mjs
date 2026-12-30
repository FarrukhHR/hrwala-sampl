import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
const src = readFileSync("supabase/functions/management-users/index.ts", "utf8");
const start = src.indexOf("    const jobCountsByEmployer");
const end = src.indexOf("\n  } catch {", start);
const code = ts.transpileModule(
  "async function aggregate(service,collected){" + src.slice(start, end) + "}",
  { compilerOptions: { target: ts.ScriptTarget.ES2022 } },
).outputText;
const aggregate = new Function("reply", code + ";return aggregate;")((body, status = 200) => ({
  body,
  status,
}));
function serviceFor(rows, error = null) {
  return {
    from: () => ({
      select: () => ({
        order: () => ({ range: async (a, b) => ({ data: rows.slice(a, b + 1), error }) }),
      }),
    }),
  };
}
const rows = Array.from({ length: 1002 }, (_, i) => ({
  id: String(i),
  employer_id: i === 1001 ? null : i % 2 ? "a" : "b",
  status: i % 3 ? "Open" : "Closed",
}));
const users = [
  { id: "a", type: "company" },
  { id: "b", type: "company" },
  { id: "zero", type: "company" },
  { id: "person", type: "candidate" },
];
const result = await aggregate(serviceFor(rows), structuredClone(users));
assert.equal(result.body.stats.totalJobs, 1002);
assert.equal(result.body.stats.companies, 3);
assert.equal(result.body.stats.candidates, 1);
for (const u of result.body.users.filter((u) => u.type === "company")) {
  const own = rows.filter((r) => r.employer_id === u.id);
  assert.equal(u.jobsPosted, own.length);
  assert.equal(u.openJobs, own.filter((r) => r.status === "Open").length);
}
assert.equal(result.body.users.find((u) => u.id === "zero").jobsPosted, 0);
const failed = await aggregate(
  serviceFor([], new Error("database failed")),
  structuredClone(users),
);
assert.equal(failed.status, 503);
assert.equal(failed.body.ok, false);
console.log(
  "PASS: per-employer counts, empty companies, open/closed jobs, total jobs including unassigned, pagination beyond 1000, query failure never shown as zero.",
);
