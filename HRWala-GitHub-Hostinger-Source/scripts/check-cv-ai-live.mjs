import assert from "node:assert/strict";
import fs from "node:fs";
const env = Object.fromEntries(
  [
    ...fs
      .readFileSync(new URL("../.env.local", import.meta.url), "utf8")
      .matchAll(/^\s*([A-Z_]+)\s*=\s*(.*)$/gm),
  ].map((m) => [m[1], m[2].trim().replace(/^['"]|['"]$/g, "")]),
);
const text = `Full Name: Ayesha Demo
Phone: +92 300 1234567
City: Lahore
Country: Pakistan
Gender: Female
Date of Birth: 15 April 1995
Education
ICS (Physics) | Punjab Group of Colleges | 2022
Professional Experience
Software Engineer | Example Labs | Lahore
Jan 2021 - Dec 2023
Built internal tools.
Senior Developer | New Co
Jan 2024 - Present
Led delivery.
Skills
React - Advanced`;
async function request(body) {
  const response = await fetch(env.VITE_SUPABASE_URL + "/functions/v1/ai-cv-extract", {
    method: "POST",
    headers: { apikey: env.VITE_SUPABASE_PUBLISHABLE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return { status: response.status, data: await response.json() };
}
const invalid = await request({ text: "short" });
assert.equal(invalid.status, 400);
const result = await request({ text });
assert.equal(result.status, 200, result.data.error);
const cv = result.data.extracted;
assert.equal(cv.personal.fullName, "Ayesha Demo");
assert.equal(cv.personal.city, "Lahore");
assert.equal(cv.personal.gender, "Female");
assert(
  cv.academics.some(
    (row) => row.institution === "Punjab Group of Colleges" && row.fieldOfStudy === "Physics",
  ),
);
assert.equal(cv.experiences.length, 2);
assert(cv.experiences.some((row) => row.organization === "Example Labs"));
assert(cv.experiences.some((row) => row.organization === "New Co" && row.to === "Present"));
assert.equal(cv.personal.email, undefined);
console.log(
  "PASS live AI CV extraction: anonymous pre-signup request, source-grounded personal details, correct institution/subject, two separate jobs and Present dates. Synthetic CV only.",
);
