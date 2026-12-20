import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import ts from "typescript";
import { getCountries } from "libphonenumber-js";
let source = readFileSync("src/job-portal/InternationalPhoneInput.tsx", "utf8")
  .split("export default function InternationalPhoneInput")[0]
  .replace(/^import .*SearchableSelect.*$/m, "")
  .replace(/^import .*\.css.*$/m, "")
  .replace('"libphonenumber-js"', JSON.stringify(import.meta.resolve("libphonenumber-js")));
const code = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const api = await import("data:text/javascript;base64," + Buffer.from(code).toString("base64"));
assert.equal(api.internationalPhoneValue("0300 1234567", "PK"), "+92 300 1234567");
assert.equal(api.nationalPhoneDisplay("+92 323 4591047", "PK"), "323 4591047");
assert.equal(api.nationalPhoneDisplay("0300 1234567", "PK"), "300 1234567");
assert.equal(api.nationalPhoneDisplay("+44 7700 900123", "GB"), "7700 900123");
assert.equal(api.nationalPhoneDisplay("+9292", "PK"), "92");
assert.equal(api.isValidInternationalPhone("+923001234567"), true);
assert.equal(api.isValidInternationalPhone("+9292"), false);
for (const country of getCountries())
  assert.ok(
    existsSync("public/assets/country-flags/" + country + ".svg"),
    "Missing local flag: " + country,
  );
assert.ok(existsSync("public/assets/country-flags/LICENSE.txt"));
console.log(
  "PASS local flag coverage for all phone countries, national display, country code separation and valid international storage.",
);
