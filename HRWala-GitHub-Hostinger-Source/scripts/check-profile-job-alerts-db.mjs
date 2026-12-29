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

await db.exec(
  `create table public.hrwala_candidate_profiles(id uuid primary key references auth.users(id) on delete cascade,payload jsonb); create table public.hrwala_alert_preferences(id uuid primary key references auth.users(id) on delete cascade,rule jsonb,updated_at timestamptz default now()); create table public.hrwala_alert_deliveries(user_id uuid references auth.users(id) on delete cascade,job_id text references public.hrwala_jobs(id) on delete cascade,channel text,status text default 'pending',sent_at timestamptz,attempt_at timestamptz default now(),primary key(user_id,job_id,channel)); grant all on public.hrwala_candidate_profiles,public.hrwala_alert_preferences,public.hrwala_alert_deliveries to service_role;`,
);
const sql = readFileSync("supabase/migrations/20261229_profile_job_alerts.sql", "utf8");
await db.exec(sql);
await db.exec(sql);
const candidate = "11111111-1111-4111-8111-111111111111",
  employer = "22222222-2222-4222-8222-222222222222",
  optout = "33333333-3333-4333-8333-333333333333";
for (const id of [candidate, employer, optout])
  await db.query(
    "insert into auth.users(id,email,email_confirmed_at) values($1,'qa@example.invalid',now())",
    [id],
  );
await db.query(
  'insert into public.hrwala_alert_preferences(id,rule) values($1,\'{"enabled":false,"email":false}\')',
  [optout],
);
for (const id of [candidate, optout])
  await db.query("insert into public.hrwala_candidate_profiles(id,payload) values($1,$2)", [
    id,
    {
      skillEntries: '[{"skill":"Photoshop"}]',
      professionEntries: '[{"profession":"Graphic Designer","experience":"3 Years"}]',
    },
  ]);
let rule = (
  await db.query("select rule from public.hrwala_alert_preferences where id=$1", [candidate])
).rows[0].rule;
assert.equal(rule.enabled, true);
assert.equal(rule.profileBased, true);
assert.equal(rule.email, true);
assert.equal(rule.frequency, "Instant");
assert.equal(
  (await db.query("select rule from public.hrwala_alert_preferences where id=$1", [optout])).rows[0]
    .rule.enabled,
  false,
);
const revision = (
  await db.query("select revision from public.hrwala_profile_match_work where user_id=$1", [
    candidate,
  ])
).rows[0].revision;
await db.query(
  'update public.hrwala_candidate_profiles set payload=payload||\'{"education":"PhD"}\' where id=$1',
  [candidate],
);
assert.equal(
  (
    await db.query("select revision from public.hrwala_profile_match_work where user_id=$1", [
      candidate,
    ])
  ).rows[0].revision,
  revision,
);
await db.query("insert into public.hrwala_jobs(id,employer_id,payload) values('match-job',$1,$2)", [
  employer,
  { jobTitle: "Graphic Designer", skills: "Photoshop", experienceYears: "3 years" },
]);
let claim = (await db.query("select * from public.hrwala_claim_profile_matches(10)")).rows.find(
  (v) => v.user_id === candidate,
);
assert.ok(claim);
await db.query(
  'update public.hrwala_candidate_profiles set payload=payload||\'{"experiences":"[]"}\' where id=$1',
  [candidate],
);
await db.query("select public.hrwala_finish_profile_match($1,$2,true,null)", [
  candidate,
  claim.claimed_revision,
]);
assert.equal(
  (
    await db.query("select state from public.hrwala_profile_match_work where user_id=$1", [
      candidate,
    ])
  ).rows[0].state,
  "pending",
);
const matches = [
  {
    id: "match-job",
    score: 90,
    matchedSkills: ["Photoshop"],
    experienceMonths: 36,
    requiredMonths: 36,
  },
];
assert.equal(
  (
    await db.query("select public.hrwala_queue_profile_jobs($1,$2) as n", [
      candidate,
      JSON.stringify(matches),
    ])
  ).rows[0].n,
  1,
);
assert.equal(
  (
    await db.query("select public.hrwala_queue_profile_jobs($1,$2) as n", [
      candidate,
      JSON.stringify(matches),
    ])
  ).rows[0].n,
  0,
);
assert.equal(
  (await db.query("select * from public.hrwala_activity_emails where kind='job_match'")).rows
    .length,
  1,
);
const event = (await db.query("select * from public.hrwala_activity_emails where kind='job_match'"))
  .rows[0];
assert.equal(event.recipient_id, candidate);
assert.equal(JSON.parse(event.context.jobs)[0].title, "Graphic Designer");
assert.ok(!JSON.stringify(event.context).includes("PhD"));
assert.equal(
  (
    await db.query("select public.hrwala_queue_profile_jobs($1,$2) as n", [
      optout,
      JSON.stringify(matches),
    ])
  ).rows[0].n,
  0,
);
await db.exec("set role authenticated");
await assert.rejects(db.query("select * from public.hrwala_profile_match_work"));
await assert.rejects(db.query("select public.hrwala_claim_profile_matches(5)"));
await assert.rejects(
  db.query("select public.hrwala_queue_profile_jobs($1,$2)", [candidate, JSON.stringify(matches)]),
);
await db.exec("reset role");
console.log(
  "Profile alert DB passed: automatic opt-in, preserved opt-out, education-only updates ignored, new jobs trigger scans, concurrent edits retained, atomic deduplication and service-only queues.",
);
await db.close();
