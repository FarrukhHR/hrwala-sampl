import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
async function load(file) {
  const compiled = ts.transpileModule(readFileSync(new URL(file, import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  return import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`);
}
const { matchesOption, alphabeticalOptions } = await load("../src/job-portal/option-search.ts");
const { pakistanCities } = await load("../src/job-portal/pakistan-cities.ts");
const results = alphabeticalOptions(
  pakistanCities.filter((city) => matchesOption(city, "L")),
  (city) => city,
);
assert(results.includes("Lahore"));
assert(results.every((city) => city.toLowerCase().startsWith("l")));
assert(!results.includes("Bahawalpur"));
assert(!results.includes("Chakwal"));
assert(matchesOption("Lahore", "  lAH  "));
assert(!matchesOption("Islamabad", "L"));
assert(matchesOption("Lower Dir", "Dir"));
assert(matchesOption("University of the Punjab", "pun uni"));
assert(matchesOption("Cafe Management", "cafe"));
assert(matchesOption("Caf\u00e9 Management", "cafe"));
assert(matchesOption("C++ Developer", "c++"));
assert(!matchesOption("Lahore", "ore"));
const source = [
  { label: "Zulu", value: 0 },
  { label: "alpha", value: 1 },
  { label: "Beta 10", value: 2 },
  { label: "Beta 2", value: 3 },
];
const sorted = alphabeticalOptions(source, (item) => item.label);
assert.deepEqual(
  sorted.map((item) => item.value),
  [1, 3, 2, 0],
);
assert.equal(source[0].value, 0);
assert.equal(
  pakistanCities.filter((city) => matchesOption(city, "")).length,
  pakistanCities.length,
);
console.log(
  `Option search checks passed: L returns ${results.length} L-prefixed cities only; case/space/accent normalization, word-prefix search, A-Z/numeric ordering and original value/index preservation.`,
);
