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
await db.exec(`create role anon; create role authenticated; create schema auth; create schema storage; create schema hrwala_private;
 create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
 create function hrwala_private.has_account_role(role_name text) returns boolean language sql stable as $$select current_setting('test.role',true)=role_name$$;
 create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
 create table storage.objects(id uuid default gen_random_uuid(),bucket_id text,name text);
 alter table storage.objects enable row level security;
 create function storage.foldername(name text) returns text[] language sql immutable as $$select (string_to_array(name,'/'))[1:array_length(string_to_array(name,'/'),1)-1]$$;
 create table public.hrwala_employee_directory(id uuid,payload jsonb);
 grant usage on schema public,auth,storage,hrwala_private to authenticated,anon;
 grant select,insert,update,delete on storage.objects to authenticated;
 grant select on public.hrwala_employee_directory to authenticated;
 insert into auth.users values('11111111-1111-4111-8111-111111111111'),('22222222-2222-4222-8222-222222222222'),('33333333-3333-4333-8333-333333333333');
 insert into public.hrwala_employee_directory values('11111111-1111-4111-8111-111111111111','{"profileComplete":"true"}');`);
const sql = readFileSync(
  new URL("../supabase/migrations/20261210_account_media.sql", import.meta.url),
  "utf8",
);
await db.exec(sql);
await db.exec(sql);
const bucket = (await db.query("select * from storage.buckets where id='hrwala-account-media'"))
  .rows[0];
assert.equal(bucket.public, false);
assert.equal(Number(bucket.file_size_limit), 41943040);
async function login(id, role) {
  await db.exec(
    `reset role;select set_config('request.jwt.claim.sub','${id}',false);select set_config('test.role','${role}',false);set role authenticated;`,
  );
}
const owner = "11111111-1111-4111-8111-111111111111",
  other = "22222222-2222-4222-8222-222222222222",
  employer = "33333333-3333-4333-8333-333333333333";
await login(owner, "candidate");
await db.exec(
  `insert into public.hrwala_account_media(user_id,kind,object_key,path,file_name) values('${owner}','video','profile','${owner}/video/test','video.mp4'),('${owner}','cv','cv1','${owner}/cv/test','cv.pdf');insert into storage.objects(bucket_id,name) values('hrwala-account-media','${owner}/video/test'),('hrwala-account-media','${owner}/cv/test');`,
);
assert.equal((await db.query("select * from public.hrwala_account_media")).rows.length, 2);
await assert.rejects(
  db.exec(
    `insert into public.hrwala_account_media(user_id,kind,object_key,path) values('${other}','video','profile','${other}/video/test')`,
  ),
);
await assert.rejects(
  db.exec(
    `insert into public.hrwala_account_media(user_id,kind,object_key,path) values('${owner}','cv','bad','${other}/cv/test')`,
  ),
);
await login(other, "candidate");
assert.equal((await db.query("select * from public.hrwala_account_media")).rows.length, 0);
assert.equal((await db.query("select * from storage.objects")).rows.length, 0);
await login(employer, "employer");
assert.equal((await db.query("select * from public.hrwala_account_media")).rows.length, 1);
assert.equal((await db.query("select * from storage.objects")).rows.length, 1);
await db.exec(`update public.hrwala_account_media set file_name='hacked'`);
await login(owner, "candidate");
assert.equal(
  (await db.query("select file_name from public.hrwala_account_media where kind='video'")).rows[0]
    .file_name,
  "video.mp4",
);
await db.exec(`update public.hrwala_account_media set deleted=true where kind='video'`);
await login(employer, "employer");
assert.equal((await db.query("select * from storage.objects")).rows.length, 0);
await db.exec("reset role;set role anon");
await assert.rejects(db.query("select * from public.hrwala_account_media"));
await db.close();
console.log(
  "Account media SQL tests passed: private bucket, idempotency, own-account access, cross-account isolation, employer video-only read, immutable foreign ownership and deletion tombstones.",
);
