import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const source = await readFile("src/job-portal/listing-collections.ts", "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
});
const {
  matchesJobCollection: matches,
  shuffleListings,
  readJobCollection,
  collectionEmptyMessage,
} = await import(`data:text/javascript;base64,${Buffer.from(outputText).toString("base64")}`);
const job = (fields = {}) => ({
  id: "sample",
  title: "Accountant",
  company: "Company",
  city: "Lahore",
  featured: false,
  sector: "Finance",
  role: "Accountant",
  type: "Full Time",
  experience: "1 Year",
  ...fields,
});

for (const item of [
  job({ title: "FEMALE Accountant" }),
  job({ description: "Applications invited from females." }),
  job({ record: { gender: "Female" } }),
  job({ record: { customFields: [{ name: "Category", value: "Jobs for Women" }] } }),
  job({ record: { roleSpecs: "<p>Open to male/female candidates.</p>" } }),
])
  assert.equal(matches(item, "females"), true, JSON.stringify(item));
assert.equal(matches(job({ record: { gender: "Male" } }), "females"), false);
assert.equal(
  matches(
    job({ description: "A malefactor is not a female keyword match.".replace("female", "gender") }),
    "females",
  ),
  false,
);
for (const item of [
  job({ type: "Internship" }),
  job({ title: "HR Intern" }),
  job({ description: "Paid INTERNSHIPS are available" }),
  job({ record: { customFields: [{ name: "Contract", value: "Intern" }] } }),
])
  assert.equal(matches(item, "internships"), true);
assert.equal(matches(job({ title: "Internal Auditor" }), "internships"), false);
assert.equal(matches(job(), ""), true);
assert.equal(readJobCollection(new URLSearchParams("category=females")), "females");
assert.equal(readJobCollection(new URLSearchParams("category=internships")), "internships");
assert.equal(readJobCollection(new URLSearchParams("category=other")), "");
assert.match(collectionEmptyMessage("females"), /female candidates/);
const rows = Array.from({ length: 50 }, (_, i) => job({ id: String(i) }));
const snapshot = structuredClone(rows);
const shuffled = shuffleListings(rows, "first-visit");
assert.deepEqual(rows, snapshot, "Ordering must not mutate stored job records");
assert.deepEqual(shuffled, shuffleListings(rows, "first-visit"), "Stable during a visit");
assert.deepEqual(
  shuffled,
  shuffleListings([...rows].reverse(), "first-visit"),
  "Refresh order must not change the visit order",
);
assert.notDeepEqual(
  shuffled,
  shuffleListings(rows, "next-visit"),
  "A new featured visit should reshuffle",
);
const subset = rows.filter((_, i) => i % 2 === 0);
assert.deepEqual(
  shuffleListings(subset, "first-visit"),
  shuffled.filter((item) => subset.includes(item)),
  "Filters preserve relative shuffled order",
);
assert.equal(
  shuffled.every((item) => item.featured === false),
  true,
  "Badges must not persist into records",
);
console.log(
  "Listing collections: nested female/internship matching, false positives, routes, immutable stable shuffle passed.",
);
