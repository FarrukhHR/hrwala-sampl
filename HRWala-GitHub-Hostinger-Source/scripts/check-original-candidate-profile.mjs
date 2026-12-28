import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "../work/public-candidate-db/node_modules/@electric-sql/pglite/dist/index.js";
const db = new PGlite();
await db.exec(`create role anon; create role authenticated; create schema hrwala_private;
create table hrwala_private.account_roles(id uuid,role text,verified boolean);
create table public.hrwala_employee_cards(id uuid,payload jsonb,photo_data text,updated_at timestamptz);
create table public.hrwala_candidate_profiles(id uuid,payload jsonb,photo_data text,updated_at timestamptz);
alter table public.hrwala_candidate_profiles enable row level security;
grant select on public.hrwala_candidate_profiles to anon,authenticated;
create function hrwala_private.can_view_candidate(uuid,boolean) returns boolean language sql stable as $$select coalesce(current_setting('test.full_access',true),'false')='true'$$;
create function hrwala_private.candidate_directory_contact(uuid,boolean) returns text language sql stable as $$select case when hrwala_private.can_view_candidate($1,$2) then case when $2 then 'AUTHORIZED_PHONE' else 'AUTHORIZED_EMAIL' end else '' end$$;`);
await db.exec(await readFile("supabase/migrations/20261222_public_candidate_cards.sql", "utf8"));
const migration = await readFile(
  "supabase/migrations/20261222_original_candidate_profile.sql",
  "utf8",
);
await db.exec(migration);
await db.exec(migration);
const personalMigration=await readFile('supabase/migrations/20261228_candidate_personal_details.sql','utf8');
await db.exec(personalMigration);
await db.exec(personalMigration);
const id = "11111111-1111-4111-8111-111111111111";
const section = (title, label, value) => ({
  id: title,
  title,
  fields: [{ id: label, label, value, multiline: true }],
});
const payload = {
  fullName: "Original Profile",
  profileComplete: "true",
  experiences: JSON.stringify([["Original role", "Original employer"]]),
  academics: [["MBA", "Finance", "Original institution", "2018"]],
  skillEntries: [["Finance", "Excel", "Expert", "10 Years", "Original company"]],
  cnic: "PRIVATE_ID",
  whatsapp: "PRIVATE_WHATSAPP",
  whatsappCountry: "PRIVATE_WHATSAPP_COUNTRY",
  address2: "PRIVATE_ADDRESS",
  email: "RAW_EMAIL",
  contact: "RAW_PHONE",
  cvSections: JSON.stringify([
    section("Executive Profile", "Summary", "Original executive summary"),
    section("Core Competencies", "Details", "Original competency"),
    section("Personal Details", "CNIC", "PRIVATE_CV"),
    section("Areas of Expertise", "Email", "PRIVATE_FIELD"),
  ]),
};
await db.query("insert into hrwala_private.account_roles values ($1,$2,true)", [id, "candidate"]);
await db.query("insert into public.hrwala_candidate_profiles values ($1,$2,$3,now())", [
  id,
  payload,
  "photo",
]);
for (const role of ["anon", "authenticated"]) {
  await db.exec(`set role ${role}`);
  assert.equal((await db.query("select * from public.hrwala_candidate_profiles")).rows.length, 0);
  const row = (await db.query("select * from public.hrwala_candidate_profile($1)", [id])).rows[0];
  assert.equal(row.payload.academics[0][2], "Original institution");
  assert.equal(JSON.parse(row.payload.experiences)[0][1], "Original employer");
  assert.equal(row.payload.skillEntries[0][4], "Original company");
  assert.equal(row.payload.cvSections.length, 2);
  assert.ok(!JSON.stringify(row).includes("PRIVATE_"));
  assert.equal(row.payload.contact, "");
  assert.equal(row.payload.email, "");
  assert.equal(
    (
      await db.query(
        "select * from public.hrwala_candidate_profile('22222222-2222-4222-8222-222222222222')",
      )
    ).rows.length,
    0,
  );
  await db.exec("reset role");
}
await db.exec("set test.full_access='true';set role authenticated");
const authorized = (await db.query("select * from public.hrwala_candidate_profile($1)", [id]))
  .rows[0];
assert.equal(authorized.payload.cnic, "PRIVATE_ID");
assert.equal(authorized.payload.whatsapp, "PRIVATE_WHATSAPP");
assert.equal(authorized.payload.whatsappCountry, "PRIVATE_WHATSAPP_COUNTRY");
assert.equal(authorized.payload.email, "AUTHORIZED_EMAIL");
assert.equal(authorized.payload.contact, "AUTHORIZED_PHONE");
assert.equal(authorized.payload.cvSections.length, 4);
await db.exec("reset role");
await db.query(
  "update public.hrwala_candidate_profiles set payload=jsonb_set(payload,'{profileComplete}','\"false\"') where id=$1",
  [id],
);
assert.equal(
  (await db.query("select * from public.hrwala_candidate_profile($1)", [id])).rows.length,
  0,
);
await db.close();
console.log(
  "Original profile passed: complete saved sections, public filtering, viewer-authorized private fields, exact candidate and incomplete exclusions, raw-table RLS, idempotence.",
);
