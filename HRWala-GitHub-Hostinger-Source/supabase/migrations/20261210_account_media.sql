-- Run once in Supabase SQL Editor after the existing HRWala security migrations.
-- Files stay private. Ownership is the authenticated account UUID, never an email supplied by the client.
begin;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('hrwala-account-media', 'hrwala-account-media', false, 41943040, array['video/mp4', 'video/webm',
    'video/quicktime', 'video/x-msvideo', 'video/ogg', 'video/x-matroska', 'application/pdf', 'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id)
  do update set
    public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;
create table if not exists public.hrwala_account_media (
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('video', 'cv', 'cv-index')),
  object_key text not null,
  path text,
  file_name text not null default '',
  mime_type text not null default '',
  byte_size bigint not null default 0 check (byte_size between 0 and 41943040),
  last_modified bigint not null default 0,
  deleted boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, kind, object_key),
  check (path is null or (split_part(path, '/', 1) = user_id::text and split_part(path,
    '/', 2) = kind)),
  check (kind <> 'cv' or byte_size <= 6291456),
  check (kind <> 'video' or object_key = 'profile'),
  check (kind <> 'cv-index' or (object_key = 'index' and path is null)),
  check (deleted or kind = 'cv-index' or path is not null)
);
alter table public.hrwala_account_media enable row level security;
revoke all on public.hrwala_account_media from anon, authenticated;
grant select, insert, update, delete on public.hrwala_account_media to authenticated;
drop policy if exists "Account media owner" on public.hrwala_account_media;
create policy "Account media owner" on public.hrwala_account_media
  for all to authenticated
  using (user_id = (
    select
      auth.uid ())
      and hrwala_private.has_account_role ('candidate'))
  with check (user_id = (
    select
      auth.uid ())
      and hrwala_private.has_account_role ('candidate'));
drop policy if exists "Employers view completed profile videos" on public.hrwala_account_media;
create policy "Employers view completed profile videos" on public.hrwala_account_media
  for select to authenticated
  using (kind = 'video'
    and not deleted
    and hrwala_private.has_account_role ('employer')
    and exists (
      select
        1
      from
        public.hrwala_employee_directory p
      where
        p.id = user_id
        and p.payload ->> 'profileComplete' = 'true'));
drop policy if exists "Account media upload" on storage.objects;
create policy "Account media upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'hrwala-account-media'
  and (storage.foldername (name))[1] = (
    select
      auth.uid ())::text
      and (storage.foldername (name))[2] in ('video', 'cv')
      and hrwala_private.has_account_role ('candidate'));
drop policy if exists "Account media owner read" on storage.objects;
create policy "Account media owner read" on storage.objects
  for select to authenticated
  using (bucket_id = 'hrwala-account-media'
    and (storage.foldername (name))[1] = (
      select
        auth.uid ())::text
        and hrwala_private.has_account_role ('candidate'));
drop policy if exists "Account media owner delete" on storage.objects;
create policy "Account media owner delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'hrwala-account-media'
    and (storage.foldername (name))[1] = (
      select
        auth.uid ())::text
        and hrwala_private.has_account_role ('candidate'));
drop policy if exists "Employers read published profile video" on storage.objects;
create policy "Employers read published profile video" on storage.objects
  for select to authenticated
  using (bucket_id = 'hrwala-account-media'
    and hrwala_private.has_account_role ('employer')
    and exists (
      select
        1
      from
        public.hrwala_account_media m
      where
        m.path = name
        and m.kind = 'video'
        and not m.deleted));
notify pgrst,
'reload schema';
commit;
