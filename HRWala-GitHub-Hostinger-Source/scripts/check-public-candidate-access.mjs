import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "../work/public-candidate-db/node_modules/@electric-sql/pglite/dist/index.js";
const db = new PGlite();
await db.exec(`create role anon; create role authenticated; create schema hrwala_private;
create table hrwala_private.account_roles(id uuid, role text, verified boolean);
create table public.hrwala_employee_cards(id uuid, payload jsonb, photo_data text, updated_at timestamptz);
alter table public.hrwala_employee_cards enable row level security;
grant select on public.hrwala_employee_cards to anon, authenticated;`);
const sql = await readFile("supabase/migrations/20261222_public_candidate_cards.sql", "utf8");
await db.exec(sql);
await db.exec(sql);
for (let i = 1; i <= 5; i++) {
  const id = `00000000-0000-0000-0000-00000000000${i}`;
  const payload = {
    fullName: "Public Candidate " + i,
    profileComplete: i === 3 ? "false" : "true",
    city: "Lahore",
    email: "PRIVATE_EMAIL",
    cnic: "PRIVATE_CNIC",
    address: "PRIVATE_ADDRESS",
    academics: JSON.stringify([["Bachelors", "Computing", "PRIVATE_INSTITUTION"]]),
    professionEntries: [["Developer", "IT", "3 years"]],
    experiences: [["Engineer", "PRIVATE_EMPLOYER"]],
    skillEntries: [["JavaScript", "PRIVATE_SKILL_DETAIL"]],
  };
  await db.query("insert into hrwala_private.account_roles values ($1,$2,$3)", [
    id,
    i === 4 ? "employer" : "candidate",
    i !== 5,
  ]);
  await db.query("insert into public.hrwala_employee_cards values ($1,$2,$3,now())", [
    id,
    payload,
    "public-photo",
  ]);
}
for (const role of ["anon", "authenticated"]) {
  await db.exec(`set role ${role}`);
  assert.equal((await db.query("select * from public.hrwala_employee_cards")).rows.length, 0);
  const result = (await db.query("select * from public.hrwala_public_candidate_cards()")).rows;
  assert.equal(result.length, 2);
  assert.ok(!JSON.stringify(result).includes("PRIVATE_"));
  assert.equal(result[0].payload.education[0][0], "Bachelors");
  assert.equal(
    (await db.query("select * from public.hrwala_public_candidate_cards(1,1)")).rows.length,
    1,
  );
  assert.equal(
    (await db.query("select * from public.hrwala_public_candidate_cards(0,0)")).rows.length,
    0,
  );
  await db.exec("reset role");
}
await db.close();
console.log(
  "Public candidate SQL passed: anonymous/authenticated summaries, private table protected, exclusions, pagination, serialized rows and idempotence.",
);
