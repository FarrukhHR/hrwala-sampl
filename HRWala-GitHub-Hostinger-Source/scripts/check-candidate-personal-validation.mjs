import assert from "node:assert/strict";
import ts from "typescript";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const api = {};
const deps = {
  "./InternationalPhoneInput": {
    isValidInternationalPhone: (value) =>
      Boolean(require("libphonenumber-js").parsePhoneNumberFromString(value)?.isValid()),
  },
  "./email-validation": {
    validateRoleEmailSync: (value) => ({
      ok: /^[^@ ]+@[^@ ]+\.[^@ ]+$/.test(value),
      message: "Please enter a valid email address.",
    }),
  },
  "./city-validation": {
    cityError: (value) => (/road|house|[0-9]/i.test(value) ? "Enter a city only." : ""),
  },
  "./personal-details": {
    ageFromBirthDate: (value) => (value === "2000-01-01" ? "26" : ""),
    formatCNIC: (value) => value,
  },
};
new Function(
  "exports",
  "require",
  ts.transpileModule(readFileSync("src/job-portal/candidate-personal-validation.ts", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText,
)(api, (key) => deps[key]);
const valid = {
  fullName: "Example Candidate",
  contact: "+923001234567",
  whatsapp: "+923451234567",
  email: "example@example.invalid",
  city: "Lahore",
  gender: "Female",
  dob: "2000-01-01",
};
assert.deepEqual(api.candidatePersonalErrors(valid, "photo"), {});
for (const field of Object.keys(valid)) {
  const errors = api.candidatePersonalErrors({ ...valid, [field]: "" }, "photo");
  assert.ok(errors[field], field);
  assert.equal(Object.keys(errors).length, 1);
}
assert.ok(api.candidatePersonalErrors(valid, "").profilePicture);
assert.equal(
  api.candidatePersonalErrors({ ...valid, cnic: "", address2: "" }, "photo").cnic,
  undefined,
);
assert.ok(api.candidatePersonalErrors({ ...valid, cnic: "123" }, "photo").cnic);
assert.ok(api.candidatePersonalErrors({ ...valid, address2: "House 1" }, "photo").address2);
console.log(
  "PASS: each required field has its own error; photo required; CNIC and City 2 optional; correcting fields clears errors.",
);
