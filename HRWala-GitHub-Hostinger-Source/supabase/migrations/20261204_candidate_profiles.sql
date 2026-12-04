-- Candidate account profiles: users can restore their own profile on any device.
create table if not exists public.hrwala_candidate_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null check (jsonb_typeof(payload) = 'object'),
  photo_data text,
  updated_at timestamptz not null default now()
);

create index if not exists hrwala_candidate_profiles_updated_idx
  on public.hrwala_candidate_profiles(updated_at desc);

alter table public.hrwala_candidate_profiles enable row level security;
revoke all on public.hrwala_candidate_profiles from anon, authenticated;
grant select, insert (id, payload, photo_data, updated_at), update (payload, photo_data, updated_at)
  on public.hrwala_candidate_profiles to authenticated;

drop policy if exists "Authenticated users read candidate directory" on public.hrwala_candidate_profiles;
drop policy if exists "Candidates read own profile" on public.hrwala_candidate_profiles;
create policy "Candidates read own profile"
  on public.hrwala_candidate_profiles
  for select
  to authenticated
  using (id = auth.uid());

drop policy if exists "Candidates insert own profile" on public.hrwala_candidate_profiles;
create policy "Candidates insert own profile"
  on public.hrwala_candidate_profiles
  for insert
  to authenticated
  with check (id = auth.uid());

drop policy if exists "Candidates update own profile" on public.hrwala_candidate_profiles;
create policy "Candidates update own profile"
  on public.hrwala_candidate_profiles
  for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

notify pgrst, 'reload schema';
