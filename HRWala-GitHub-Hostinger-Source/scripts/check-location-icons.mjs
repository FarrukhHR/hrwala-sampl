import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import ts from "typescript";
const api = {};
new Function(
  "exports",
  ts.transpileModule(readFileSync("src/job-portal/countries.ts", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText,
)(api);
for (const code of api.countryCodes) {
  assert.ok(existsSync("public/assets/country-flags/" + code + ".svg"), "Missing flag " + code);
  assert.equal(
    api.countryFlagCode(new Intl.DisplayNames(["en"], { type: "region" }).of(code)),
    code,
  );
}
assert.equal(api.countryFlagCode("Pakistan"), "PK");
assert.equal(api.countryFlagCode("United Kingdom"), "GB");
assert.equal(api.countryFlagCode("Other"), undefined);
const source = readFileSync("src/job-portal/CandidateDashboard.tsx", "utf8");
for (const old of ["Address 1", "Address 2", "Country (Address 2)"])
  assert.ok(!source.includes(old));
for (const current of ["City 2", "Country 2"]) assert.ok(source.includes(current));
console.log(
  "PASS: every listed country has a local flag, country names/values remain intact, renamed profile labels verified.",
);
