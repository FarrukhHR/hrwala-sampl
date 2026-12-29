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
 create schema auth; create schema hrwala_private;
 grant usage on schema public,auth,hrwala_private to anon,authenticated,service_role;
 create table auth.users(id uuid primary key,email text,raw_user_meta_data jsonb,email_confirmed_at timestamptz);
 create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
 create function hrwala_private.is_verified_account() returns boolean language sql as $$ select true $$;
 create table public.hrwala_jobs(id text primary key,employer_id uuid references auth.users(id),payload jsonb,status text default 'Open');
 create table public.hrwala_job_applications(id text primary key,job_id text references public.hrwala_jobs(id),candidate_id uuid references auth.users(id),kind text,payload jsonb,status text default 'Applied');
 create table public.hrwala_messages(id uuid primary key default gen_random_uuid(),application_id text references public.hrwala_job_applications(id),sender_id uuid references auth.users(id),body text);
 create table public.hrwala_direct_threads(id uuid primary key default gen_random_uuid(),employer_id uuid references auth.users(id),candidate_id uuid references auth.users(id));
 create table public.hrwala_direct_messages(id uuid primary key default gen_random_uuid(),thread_id uuid references public.hrwala_direct_threads(id),sender_id uuid references auth.users(id),body text);
 grant update on public.hrwala_job_applications to authenticated;
 grant select on public.hrwala_job_applications,public.hrwala_messages to authenticated;
`);
await db.exec(
  readFileSync("supabase/migrations/20261211_application_status_notifications.sql", "utf8"),
);
const activitySql = readFileSync("supabase/migrations/20261229_activity_emails.sql", "utf8");
await db.exec(activitySql);
await db.exec(activitySql);
const candidate = "11111111-1111-4111-8111-111111111111",
  employer = "22222222-2222-4222-8222-222222222222";
for (const [id, role] of [
  [candidate, "candidate"],
  [employer, "employer"],
])
  await db.query(
    "insert into auth.users(id,email,raw_user_meta_data,email_confirmed_at) values($1,$2,$3,now())",
    [id, role + "@example.invalid", { portal_role: role, full_name: role }],
  );
await db.query(
  "insert into public.hrwala_jobs(id,employer_id,payload) values('activity-job',$1,$2)",
  [employer, { jobTitle: "Designer", companyName: "Test Company", timeline: "2020-01-01" }],
);
await db.query(
  "insert into public.hrwala_job_applications(id,job_id,candidate_id,kind,payload) values('activity-app','activity-job',$1,'profile',$2)",
  [candidate, { candidateName: "QA Candidate" }],
);
let queue = (await db.query("select * from public.hrwala_activity_emails order by kind")).rows;
assert.equal(queue.length, 2);
assert.equal(queue.find((e) => e.kind === "application_received").recipient_id, employer);
assert.equal(queue.find((e) => e.kind === "application_confirmed").recipient_id, candidate);
await db.exec(
  "update public.hrwala_job_applications set status='Viewed' where id='activity-app'; update public.hrwala_job_applications set status='Viewed' where id='activity-app'; update public.hrwala_job_applications set status='Shortlisted' where id='activity-app'",
);
assert.equal(
  (await db.query("select * from public.hrwala_activity_emails where kind='application_status'"))
    .rows.length,
  2,
);
assert.equal(
  (await db.query("select * from public.hrwala_activity_emails where kind='message'")).rows.length,
  0,
);
assert.equal(
  (
    await db.query(
      "select * from public.hrwala_application_status_emails where delivery_status!='skipped'",
    )
  ).rows.length,
  0,
);
for (const sender of [candidate, employer])
  await db.query(
    "insert into public.hrwala_messages(application_id,sender_id,body) values('activity-app',$1,'Private content')",
    [sender],
  );
const thread = (
  await db.query(
    "insert into public.hrwala_direct_threads(employer_id,candidate_id) values($1,$2) returning id",
    [employer, candidate],
  )
).rows[0].id;
for (const sender of [candidate, employer])
  await db.query(
    "insert into public.hrwala_direct_messages(thread_id,sender_id,body) values($1,$2,'Direct private content')",
    [thread, sender],
  );
queue = (await db.query("select * from public.hrwala_activity_emails where kind='message'")).rows;
assert.equal(queue.length, 4);
assert.equal(queue.filter((e) => e.recipient_id === candidate).length, 2);
assert.equal(queue.filter((e) => e.recipient_id === employer).length, 2);
assert.ok(queue.some((e) => e.context.conversation === "direct:" + thread));
assert.ok(queue.every((e) => !JSON.stringify(e.context).includes("Private content")));
await db.exec("set role authenticated");
await db.query("select set_config('request.jwt.claim.sub',$1,false)", [candidate]);
await assert.rejects(db.query("select * from public.hrwala_activity_emails"));
await assert.rejects(db.query("select * from public.hrwala_claim_activity_emails(20)"));
await db.exec("reset role");
const first = (await db.query("select * from public.hrwala_claim_activity_emails(20)")).rows;
assert.equal(first.length, 8);
assert.equal(
  (await db.query("select * from public.hrwala_claim_activity_emails(20)")).rows.length,
  0,
);
await db.query(
  "update public.hrwala_activity_emails set delivery_status='failed',next_attempt_at=now()-interval '1 minute' where id=$1",
  [first[0].id],
);
assert.equal(
  (await db.query("select * from public.hrwala_claim_activity_emails(20)")).rows[0].attempts,
  2,
);
await db.exec("set role anon");
await assert.rejects(db.query("select * from public.hrwala_activity_emails"));
await db.exec("reset role");
console.log(
  "Activity queue: apply emails to both parties, status deduplication, bidirectional application/direct messages, private content, RLS and retry locking passed.",
);
await db.close();
