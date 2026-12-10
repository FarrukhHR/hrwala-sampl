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

await db.exec(
  readFileSync(
    new URL(
      "../supabase/migrations/20261211_application_status_notifications.sql",
      import.meta.url,
    ),
    "utf8",
  ),
);
await db.exec(
  readFileSync(
    new URL(
      "../supabase/migrations/20261211_application_status_notifications.sql",
      import.meta.url,
    ),
    "utf8",
  ),
);
const candidate = "11111111-1111-4111-8111-111111111111",
  employer = "22222222-2222-4222-8222-222222222222";
for (const [id, role] of [
  [candidate, "candidate"],
  [employer, "employer"],
])
  await db.query(
    "insert into auth.users(id,email,raw_user_meta_data,email_confirmed_at) values($1,$2,$3,now())",
    [id, role + "@example.com", { portal_role: role, full_name: role }],
  );
await db.query(
  "insert into public.hrwala_jobs(id,employer_id,payload) values('status-job',$1,$2)",
  [employer, { jobTitle: "HR Manager", companyName: "Test Company" }],
);
await db.query(
  "insert into public.hrwala_job_applications(id,job_id,candidate_id,kind,payload) values('status-app','status-job',$1,'profile',$2)",
  [candidate, { candidateName: "Test Candidate" }],
);
assert.equal(
  (await db.query("select count(*)::int as n from public.hrwala_messages")).rows[0].n,
  0,
);
await db.exec("set role authenticated");
await db.query("select set_config('request.jwt.claim.sub',$1,false)", [employer]);
await db.exec(
  "update public.hrwala_job_applications set status='Shortlisted' where id='status-app'",
);
let messages = await db.query(
  "select body,application_status,sender_id from public.hrwala_messages",
);
assert.equal(messages.rows.length, 1);
assert.equal(messages.rows[0].application_status, "Shortlisted");
assert.equal(messages.rows[0].sender_id, employer);
assert.match(messages.rows[0].body, /Congratulations!.*shortlisted/s);
assert.match(messages.rows[0].body, /Hi Test Candidate/);
await db.exec(
  "update public.hrwala_job_applications set status='Shortlisted' where id='status-app'",
);
assert.equal((await db.query("select * from public.hrwala_messages")).rows.length, 1);
for (const status of ["Viewed", "Interviewed", "Hired", "Rejected", "Applied"])
  await db.query("update public.hrwala_job_applications set status=$1 where id='status-app'", [
    status,
  ]);
assert.equal((await db.query("select * from public.hrwala_messages")).rows.length, 6);
await assert.rejects(db.query("select * from public.hrwala_application_status_emails"));
await assert.rejects(
  db.query(
    "insert into public.hrwala_messages(application_id,sender_id,body,application_status) values('status-app',$1,'Spoof','Hired')",
    [employer],
  ),
);
await db.query("select set_config('request.jwt.claim.sub',$1,false)", [candidate]);
assert.equal(
  (await db.query("update public.hrwala_job_applications set status='Hired' where id='status-app'"))
    .affectedRows,
  0,
);
await db.query(
  "insert into public.hrwala_notification_preferences(id,application_updates) values($1,false)",
  [candidate],
);
await db.exec("reset role;set role service_role");
const first = await db.query("select * from public.hrwala_claim_status_emails(2)");
const second = await db.query("select * from public.hrwala_claim_status_emails(2)");
assert.equal(first.rows.length, 2);
assert.equal(second.rows.length, 2);
assert.ok(first.rows.every((a) => !second.rows.some((b) => a.id === b.id)));
await db.query(
  "update public.hrwala_application_status_emails set delivery_status='sent' where id=$1",
  [first.rows[0].id],
);
assert.equal(
  (
    await db.query("select attempts from public.hrwala_application_status_emails where id=$1", [
      first.rows[0].id,
    ])
  ).rows[0].attempts,
  1,
);
await db.exec("reset role");
await db.query("delete from auth.users where id=$1", [candidate]);
assert.equal(
  (await db.query("select * from public.hrwala_application_status_emails")).rows.length,
  0,
);
await db.close();
console.log(
  "Status notification DB checks passed: all six statuses, atomic in-app messages/email queue, same-status deduplication, permissions, trusted metadata, independent claims and account deletion cleanup.",
);
