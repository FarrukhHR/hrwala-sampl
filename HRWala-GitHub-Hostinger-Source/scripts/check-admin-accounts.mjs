import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
const { PGlite } = await import(
  pathToFileURL(
    path.join(tmpdir(), "hrwala-security-audit/node_modules/@electric-sql/pglite/dist/index.js"),
  ).href
);
const db = new PGlite();
await db.exec(`create role anon; create role authenticated; create role service_role;
create schema auth; create schema hrwala_private;
create table auth.users(id uuid primary key,email text,created_at timestamptz,last_sign_in_at timestamptz,email_confirmed_at timestamptz,deleted_at timestamptz,raw_user_meta_data jsonb);
create table hrwala_private.account_roles(id uuid primary key,role text);
create table public.hrwala_candidate_profiles(id uuid primary key,payload jsonb);
create table public.hrwala_employer_profiles(id uuid primary key,payload jsonb);
insert into auth.users(id,email,raw_user_meta_data) select ('00000000-0000-4000-8000-'||lpad(i::text,12,'0'))::uuid, 'user'||i||'@example.com', '{}'::jsonb from generate_series(1,5) i;
insert into hrwala_private.account_roles values('00000000-0000-4000-8000-000000000001','candidate');
update auth.users set raw_user_meta_data='{"portal_role":"employer"}' where email in ('user2@example.com','user5@example.com');
insert into public.hrwala_candidate_profiles values('00000000-0000-4000-8000-000000000003','{}'),('00000000-0000-4000-8000-000000000005','{}');`);
const sql = readFileSync(
  new URL("../supabase/migrations/20261211_admin_account_directory.sql", import.meta.url),
  "utf8",
);
await db.exec(sql);
await db.exec(sql);
const rows = (await db.query("select * from public.hrwala_admin_accounts order by email")).rows;
assert.deepEqual(
  rows.map((r) => r.account_type),
  ["Employee", "Employer", "Employee", "Unassigned", "Employer"],
);
assert.equal(rows[4].needs_role_review, true);
for (const role of ["anon", "authenticated"]) {
  await db.exec(`set role ${role}`);
  await assert.rejects(db.query("select * from public.hrwala_admin_accounts"), /permission denied/);
  await db.exec("reset role");
}
await db.exec("set role service_role");
assert.equal((await db.query("select * from public.hrwala_admin_accounts")).rows.length, 5);
await db.exec("reset role");
assert.equal(
  (await db.query("select count(*)::int n from hrwala_private.account_roles")).rows[0].n,
  1,
);
await db.close();
console.log(
  "Admin accounts SQL passed: role mapping, profile fallback, unassigned/conflicts, idempotency, private access and unchanged roles.",
);
