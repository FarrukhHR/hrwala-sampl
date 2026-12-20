begin;
create table if not exists public.hrwala_profile_notices (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  message text not null,
  created_at timestamptz not null default now(),
  dismissed_at timestamptz
);
changes alter table public.hrwala_profile_notices
  add column if not exists title text not null default 'Profile update';
alter table public.hrwala_profile_notices
  add column if not exists read_at timestamptz;
alter table public.hrwala_profile_notices
  add column if not exists deleted_at timestamptz;
alter table public.hrwala_profile_notices enable row level security;
revoke all on public.hrwala_profile_notices from anon, authenticated;
grant select, update (dismissed_at, read_at, deleted_at) on public.hrwala_profile_notices to authenticated;
drop policy if exists "Read own profile notices" on public.hrwala_profile_notices;
drop policy if exists "Dismiss own profile notices" on public.hrwala_profile_notices;
create policy "Read own profile notices" on public.hrwala_profile_notices
  for select to authenticated
  using (user_id = (
    select
      auth.uid ()));
create policy "Dismiss own profile notices" on public.hrwala_profile_notices
  for update to authenticated
  using (user_id = (
    select
      auth.uid ()))
  with check (user_id = (
    select
      auth.uid ()));
create index if not exists hrwala_notices_user_created_idx on public.hrwala_profile_notices
  (user_id, created_at desc);
update
  public.hrwala_profile_notices
set
  title = 'Your location has been updated'
where
  id like 'city-correction-20261218-%';
do $$
begin
  if not exists (
    select
      1
    from
      pg_publication_tables
    where
      pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'hrwala_profile_notices') then
  alter publication supabase_realtime
    add table public.hrwala_profile_notices;
end if;
end
$$;
commit;
