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
// The latest hardening is safe to rerun.
await db.exec(
  readFileSync(
    new URL("../supabase/migrations/20261208_security_access_controls.sql", import.meta.url),
    "utf8",
  ),
);
// Match projects where the optional vacancy-decrement migration was never run.
assert.ok(
  (
    await db.query(
      "select proconfig from pg_proc where oid = 'public.hrwala_decrement_job_vacancies()'::regprocedure",
    )
  ).rows[0].proconfig.includes('search_path=""'),
);
await db.exec(
  "drop trigger hrwala_job_application_decrement_vacancies on public.hrwala_job_applications; drop function public.hrwala_decrement_job_vacancies();",
);
await db.exec(readFileSync(new URL("../supabase/security-update.sql", import.meta.url), "utf8"));
assert.equal(
  (
    await db.query(
      "select to_regprocedure('public.hrwala_decrement_job_vacancies()') as optional_function",
    )
  ).rows[0].optional_function,
  null,
);
const ids = {
  candidate: "11111111-1111-4111-8111-111111111111",
  other: "22222222-2222-4222-8222-222222222222",
  employer: "33333333-3333-4333-8333-333333333333",
  otherEmployer: "44444444-4444-4444-8444-444444444444",
  unverified: "55555555-5555-4555-8555-555555555555",
  admin: "66666666-6666-4666-8666-666666666666",
  wildcard: "77777777-7777-4777-8777-777777777777",
};
for (const [kind, id] of Object.entries(ids)) {
  const role =
    kind.includes("Employer") || kind === "employer" || kind === "unverified"
      ? "employer"
      : "candidate";
  const email =
    kind === "admin"
      ? "hello@hrwala.net"
      : kind === "wildcard"
        ? "%@hrwala.net"
        : `${kind}@example.com`;
  await db.query(
    "insert into auth.users(id,email,raw_user_meta_data,email_confirmed_at) values($1,$2,$3,$4)",
    [id, email, { portal_role: role, full_name: kind }, kind === "unverified" ? null : new Date()],
  );
}
async function as(kind, sql) {
  await db.exec(
    `reset role; set role ${kind === "anon" ? "anon" : kind === "service" ? "service_role" : "authenticated"};`,
  );
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [ids[kind] || ""]);
  return db.query(sql);
}
let checks = 0;
async function deny(kind, sql) {
  try {
    const result = await as(kind, sql);
    assert.equal(
      result.affectedRows || result.rows.length,
      0,
      "Unauthorized operation unexpectedly succeeded",
    );
  } catch (error) {
    assert.ok(["42501", "23514"].includes(error.code), error.message);
  }
  checks++;
}
await as(
  "employer",
  `insert into public.hrwala_jobs(id,employer_id,payload) values('job','${ids.employer}','{"vacancies":"10"}')`,
);
await deny(
  "candidate",
  `insert into public.hrwala_jobs(id,employer_id,payload) values('bad-job','${ids.candidate}','{}')`,
);
await deny(
  "unverified",
  `insert into public.hrwala_jobs(id,employer_id,payload) values('bad-job','${ids.unverified}','{}')`,
);
await as(
  "candidate",
  `insert into public.hrwala_candidate_profiles(id,payload) values('${ids.candidate}','{"fullName":"Candidate","email":"candidate@example.com","contact":"0300 1234567","cnic":"private","dob":"1990-01-01"}')`,
);
await deny(
  "employer",
  `insert into public.hrwala_candidate_profiles(id,payload) values('${ids.employer}','{}')`,
);
await deny("other", `select * from public.hrwala_candidate_profiles where id='${ids.candidate}'`);
await as(
  "candidate",
  `insert into public.hrwala_job_applications(id,job_id,candidate_id,kind,payload) values('app','job','${ids.candidate}','profile','{"profile":{"draft":{"contact":"0300 1234567"}}}')`,
);
assert.equal(
  (
    await as(
      "employer",
      "select payload #>> '{profile,draft,contact}' as phone from public.hrwala_job_applications where id='app'",
    )
  ).rows[0].phone,
  null,
);
checks++;
await deny(
  "employer",
  `insert into public.hrwala_job_applications(id,job_id,candidate_id,kind,payload) values('bad','job','${ids.employer}','profile','{}')`,
);
await deny(
  "otherEmployer",
  "update public.hrwala_job_applications set status='Hired' where id='app'",
);
assert.equal(
  (await as("employer", "update public.hrwala_job_applications set status='Viewed' where id='app'"))
    .affectedRows,
  1,
);
checks++;
await deny("candidate", "update public.hrwala_job_applications set status='Hired' where id='app'");
await deny("other", "select * from public.hrwala_job_applications");
for (const table of [
  "hrwala_candidate_profiles",
  "hrwala_employer_profiles",
  "hrwala_job_applications",
  "hrwala_messages",
  "hrwala_support_admins",
  "hrwala_support_tickets",
  "hrwala_support_messages",
  "hrwala_feedback",
  "hrwala_direct_threads",
  "hrwala_direct_messages",
])
  await deny("anon", `select * from public.${table}`);
const ticket = "88888888-8888-4888-8888-888888888888";
await as(
  "candidate",
  `insert into public.hrwala_support_tickets(id,user_id,portal_role,user_email,subject) values('${ticket}','${ids.candidate}','candidate','candidate@example.com','Help')`,
);
await deny(
  "candidate",
  `insert into public.hrwala_support_tickets(user_id,portal_role,user_email,subject) values('${ids.candidate}','employer','victim@example.com','Spoof')`,
);
await deny(
  "candidate",
  `update public.hrwala_support_tickets set last_sender='admin' where id='${ticket}'`,
);
await deny(
  "other",
  `insert into public.hrwala_support_messages(ticket_id,sender_type,sender_id,body) values('${ticket}','user','${ids.other}','Unauthorized')`,
);
await deny(
  "candidate",
  `insert into public.hrwala_support_messages(ticket_id,sender_type,sender_id,body) values('${ticket}','admin','${ids.candidate}','Spoof')`,
);
assert.equal(
  (await as("wildcard", "select public.is_hrwala_support_admin() as allowed")).rows[0].allowed,
  false,
);
checks++;
assert.equal(
  (await as("admin", "select public.is_hrwala_support_admin() as allowed")).rows[0].allowed,
  true,
);
checks++;
const conversation = (
  await as("employer", `select public.hrwala_start_employee_conversation('${ids.candidate}') as id`)
).rows[0].id;
await deny("candidate", `select public.hrwala_start_employee_conversation('${ids.other}')`);
await deny(
  "other",
  `insert into public.hrwala_direct_messages(thread_id,sender_id,body) values('${conversation}','${ids.other}','Unauthorized')`,
);
await as(
  "candidate",
  `insert into public.hrwala_direct_messages(thread_id,sender_id,body) values('${conversation}','${ids.candidate}','Hello')`,
);
await deny("other", "select * from public.hrwala_direct_messages");
await deny("candidate", `select public.hrwala_claim_support_notification('test')`);
assert.equal(
  (await as("service", "select public.hrwala_claim_support_notification('test') as claimed"))
    .rows[0].claimed,
  true,
);
checks++;
assert.equal(
  (await as("service", "select public.hrwala_claim_support_notification('test') as claimed"))
    .rows[0].claimed,
  false,
);
checks++;
await db.exec("reset role");
await assert.rejects(
  db.query(
    "update auth.users set raw_user_meta_data='{" + '"portal_role":"employer"' + "}' where id=$1",
    [ids.candidate],
  ),
  { code: "42501" },
);
checks++;
assert.equal(
  (await as("anon", "select payload from public.hrwala_employee_directory")).rows.some(
    (row) => row.payload.cnic || row.payload.dob || row.payload.email || row.payload.contact,
  ),
  false,
);
checks++;
assert.equal(
  (
    await as(
      "otherEmployer",
      `select * from public.hrwala_employee_directory where id='${ids.candidate}'`,
    )
  ).rows.length,
  0,
);
checks++;
let visible = (
  await as(
    "employer",
    `select payload from public.hrwala_employee_directory where id='${ids.candidate}'`,
  )
).rows[0].payload;
assert.equal(visible.email, "candidate@example.com");
assert.equal(visible.contact, "");
checks += 2;
await deny("employer", `select * from public.hrwala_employee_contacts where id='${ids.candidate}'`);
await as(
  "candidate",
  `insert into public.hrwala_candidate_privacy(id,visibility,show_phone) values('${ids.candidate}','all',true)`,
);
visible = (
  await as(
    "otherEmployer",
    `select payload from public.hrwala_employee_directory where id='${ids.candidate}'`,
  )
).rows[0].payload;
assert.equal(visible.contact, "0300 1234567");
checks++;
await as("candidate", "update public.hrwala_candidate_privacy set show_phone=false");
visible = (
  await as(
    "otherEmployer",
    `select payload from public.hrwala_employee_directory where id='${ids.candidate}'`,
  )
).rows[0].payload;
assert.equal(visible.contact, "");
checks++;
await deny("anon", "select * from public.hrwala_candidate_privacy");
await deny(
  "other",
  `update public.hrwala_candidate_privacy set show_phone=true where id='${ids.candidate}'`,
);
assert.equal((await as("anon", "select * from public.hrwala_employee_directory")).rows.length, 0);
checks++;
await db.exec("reset role");
await db.exec(
  readFileSync(
    new URL("../supabase/migrations/20261208_fix_user_deletion.sql", import.meta.url),
    "utf8",
  ),
);
await db.exec(
  readFileSync(
    new URL("../supabase/migrations/20261208_fix_user_deletion.sql", import.meta.url),
    "utf8",
  ),
);
await db.query("delete from auth.users where id=$1", [ids.candidate]);
assert.equal(
  (
    await db.query(
      "select count(*)::int as n from public.hrwala_job_applications where candidate_id=$1",
      [ids.candidate],
    )
  ).rows[0].n,
  0,
);
assert.equal(
  (
    await db.query("select count(*)::int as n from public.hrwala_employee_cards where id=$1", [
      ids.candidate,
    ])
  ).rows[0].n,
  0,
);
// Exercise an employer with both a completed profile and a job with another applicant.
await db.query("insert into public.hrwala_employer_profiles(id,payload) values($1,$2)", [
  ids.employer,
  { companyName: "Delete fixture", profileComplete: "true" },
]);
await db.query(
  "insert into public.hrwala_job_applications(id,job_id,candidate_id,kind,payload) values('remaining-app','job',$1,'profile','{}')",
  [ids.other],
);
await db.query("delete from auth.users where id=$1", [ids.employer]);
assert.equal(
  (
    await db.query("select count(*)::int as n from public.hrwala_jobs where employer_id=$1", [
      ids.employer,
    ])
  ).rows[0].n,
  0,
);
assert.equal(
  (
    await db.query(
      "select count(*)::int as n from public.hrwala_job_applications where id='remaining-app'",
    )
  ).rows[0].n,
  0,
);
assert.equal(
  (
    await db.query("select count(*)::int as n from public.hrwala_employer_logo_cards where id=$1", [
      ids.employer,
    ])
  ).rows[0].n,
  0,
);
assert.equal(
  (await db.query("select count(*)::int as n from auth.users where id=$1", [ids.other])).rows[0].n,
  1,
);
checks += 6;
await db.close();
console.log(
  `Security DB checks passed: ${migrations.length} migrations, idempotent hardening, ${checks} permission/identity assertions.`,
);
