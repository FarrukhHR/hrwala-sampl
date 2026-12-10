// Uses an isolated temporary PGlite installation, never the live database.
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
await db.exec(`
  create role anon; create role authenticated; create role service_role bypassrls;
  create schema auth; create schema storage;
  grant usage on schema public,auth,storage to anon,authenticated,service_role;
  create table auth.users(id uuid primary key, email text, phone text, raw_user_meta_data jsonb default '{}', email_confirmed_at timestamptz, created_at timestamptz default now(), deleted_at timestamptz);
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
  create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb $$;
  create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
  create table storage.objects(id uuid default gen_random_uuid(),bucket_id text,name text);
  alter table storage.objects enable row level security;
  grant select,insert,delete on storage.objects to authenticated;
  create function storage.foldername(name text) returns text[] language sql immutable as $$ select (string_to_array(name,'/'))[1:array_length(string_to_array(name,'/'),1)-1] $$;
  create publication supabase_realtime;
`);
const migrations = [
  "20261202_public_jobs",
  "20261203_candidate_employer_messages",
  "20261203_decrement_job_vacancies",
  "20261204_candidate_profiles",
  "20261204_employer_profiles",
  "20261205_applied_company_profile",
  "20261205_employee_directory",
  "20261205_security_hardening",
  "20261206_fix_security_advisors",
  "20261206_employee_direct_messages",
  "20261206_help_and_feedback",
  "20261208_security_access_controls",
];
for (const name of migrations) {
  try {
    await db.exec(
      readFileSync(new URL(`../supabase/migrations/${name}.sql`, import.meta.url), "utf8"),
    );
  } catch (error) {
    console.error(`Migration failed: ${name}: ${error.message}`);
    await db.close();
    process.exit(1);
  }
}

await db.exec(
  readFileSync(
    new URL("../supabase/migrations/20261208_fix_user_deletion.sql", import.meta.url),
    "utf8",
  ),
);
await db.exec(
  readFileSync(
    new URL("../supabase/migrations/20261211_dashboard_features.sql", import.meta.url),
    "utf8",
  ),
);
await db.exec(
  readFileSync(
    new URL("../supabase/migrations/20261211_dashboard_features.sql", import.meta.url),
    "utf8",
  ),
);
const a = "11111111-1111-4111-8111-111111111111",
  b = "22222222-2222-4222-8222-222222222222",
  c = "33333333-3333-4333-8333-333333333333";
for (const [id, role, name] of [
  [a, "candidate", "Candidate A"],
  [b, "employer", "Employer B"],
  [c, "candidate", "Candidate C"],
])
  await db.query(
    "insert into auth.users(id,email,raw_user_meta_data,email_confirmed_at) values($1,$2,$3,now())",
    [id, id + "@example.com", { portal_role: role, full_name: name }],
  );
await db.query("insert into public.hrwala_jobs(id,employer_id,payload) values('job',$1,'{}')", [b]);
await db.exec("set role authenticated");
await db.query("select set_config('request.jwt.claim.sub',$1,false)", [a]);
await db.query("insert into public.hrwala_alert_preferences(id,rule) values($1,$2)", [
  a,
  { enabled: true, keywords: "HR" },
]);
await assert.rejects(
  db.query("insert into public.hrwala_alert_preferences(id,rule) values($1,'{}')", [c]),
);
assert.equal(
  (await db.query("select * from public.hrwala_account_links").catch(() => ({ rows: [] }))).rows
    .length,
  0,
);
await assert.rejects(db.query("select public.hrwala_control_role($1)", [b]));
await db.exec("reset role");
await db.query(
  "insert into public.hrwala_account_link_tickets(token_hash,source_id) values('valid',$1)",
  [a],
);
await assert.rejects(db.query("select public.hrwala_complete_account_link('valid',$1)", [c]));
await db.query("select public.hrwala_complete_account_link('valid',$1)", [b]);
assert.equal(
  (await db.query("select employer_id from public.hrwala_account_links where candidate_id=$1", [a]))
    .rows[0].employer_id,
  b,
);
await assert.rejects(db.query("select public.hrwala_complete_account_link('valid',$1)", [b]));
assert.equal(
  (await db.query("select public.hrwala_claim_job_alert($1,'job','email') as ok", [a])).rows[0].ok,
  true,
);
assert.equal(
  (await db.query("select public.hrwala_claim_job_alert($1,'job','email') as ok", [a])).rows[0].ok,
  false,
);
await db.query("update public.hrwala_alert_deliveries set status='failed' where user_id=$1", [a]);
assert.equal(
  (await db.query("select public.hrwala_claim_job_alert($1,'job','email') as ok", [a])).rows[0].ok,
  true,
);
for (let i = 0; i < 31; i++)
  assert.equal(
    (await db.query("select public.hrwala_claim_ai_search($1) as ok", [a])).rows[0].ok,
    i < 30,
  );
// Default discovery for verified employers, explicit privacy choices remain restrictive.
await db.exec("set role authenticated");
await db.query("select set_config('request.jwt.claim.sub',$1,false)", [b]);
assert.equal(
  (await db.query("select id from public.hrwala_employee_directory where id=$1", [c])).rows.length,
  1,
);
await db.exec("reset role");
await db.query(
  "insert into public.hrwala_candidate_privacy(id,visibility) values($1,'applications')",
  [c],
);
await db.exec("set role authenticated");
await db.query("select set_config('request.jwt.claim.sub',$1,false)", [b]);
assert.equal(
  (await db.query("select id from public.hrwala_employee_directory where id=$1", [c])).rows.length,
  0,
);
await db.exec("reset role");
await db.query("delete from auth.users where id=$1", [a]);
assert.equal((await db.query("select * from public.hrwala_account_links")).rows.length, 0);
assert.equal((await db.query("select * from public.hrwala_alert_preferences")).rows.length, 0);
await db.close();
console.log(
  "Dashboard DB checks passed: migration replay, ownership, account linking/replay, alert idempotency, AI quota, directory privacy and deletion cascade.",
);
