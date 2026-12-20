import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import ts from "typescript";
async function load(file) {
  const js = ts.transpileModule(readFileSync(new URL(file, import.meta.url), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  return import("data:text/javascript;base64," + Buffer.from(js).toString("base64"));
}
const { countries, matchesCountry } = await load("../src/job-portal/countries.ts");
for (const name of ["Pakistan", "Portugal", "United States", "United Kingdom", "Other"])
  assert.ok(countries.includes(name));
assert.ok(countries.length >= 240);
assert.equal(matchesCountry(" Portugal ", "portugal"), true);
assert.equal(matchesCountry("Pakistan", "Portugal"), false);
assert.equal(matchesCountry(undefined, ""), true);
assert.equal(matchesCountry(undefined, "Pakistan"), false);
const { parseCvText, mergeCvDraft } = await load("../src/job-portal/cv-profile-parser.ts");
const parsed = parseCvText(
  "Personal Details\nCountry: Portugal\nCity: Lisbon\nExperience\nDesignation: Developer\nCompany: Example Ltd\nCountry: United Kingdom\nCity: London",
  [],
  true,
);
assert.equal(parsed.country, "Portugal");
assert.equal(JSON.parse(parsed.experiences)[0].country, "United Kingdom");
assert.equal(
  mergeCvDraft({ country: "My custom country" }, parsed, true).country,
  "My custom country",
);
assert.equal(
  mergeCvDraft({}, parseCvText("Personal Details\nCountry 2: Portugal", [], true), true).country2,
  "Portugal",
);
const { PGlite } = await import(
  pathToFileURL(
    path.join(tmpdir(), "hrwala-security-audit/node_modules/@electric-sql/pglite/dist/index.js"),
  ).href
);
const db = new PGlite();
await db.exec(`create schema hrwala_private;
create table public.hrwala_candidate_profiles(id uuid primary key,payload jsonb);
create table public.directory(id uuid primary key,payload jsonb);
create function hrwala_private.sync_employee_directory(user_id uuid) returns void language plpgsql as $$begin
insert into public.directory select p.id,jsonb_build_object('city', coalesce(p.payload->>'city', '')) from public.hrwala_candidate_profiles p where p.id=user_id on conflict(id) do update set payload=excluded.payload;
end$$;
create function public.hrwala_applied_company_profile(job_id text) returns jsonb language sql as $$select jsonb_build_object('city', coalesce(p.payload->>'city', '')) from public.hrwala_candidate_profiles p limit 1$$;
insert into public.hrwala_candidate_profiles values('11111111-1111-4111-8111-111111111111','{"city":"Lisbon","country":"Portugal","cnic":"private"}');`);
const migration = readFileSync(
  new URL("../supabase/migrations/20261211_candidate_country_directory.sql", import.meta.url),
  "utf8",
);
await db.exec(migration);
await db.exec(migration);
assert.deepEqual((await db.query("select payload from public.directory")).rows[0].payload, {
  city: "Lisbon",
  country: "Portugal",
});
assert.deepEqual(
  (await db.query("select public.hrwala_applied_company_profile('test') result")).rows[0].result,
  { city: "Lisbon", country: "Portugal" },
);
await db.close();
console.log(
  "Country checks passed: available/custom names, exact country filters, CV mapping, preserved edits and idempotent directory migration without exposing private data.",
);
