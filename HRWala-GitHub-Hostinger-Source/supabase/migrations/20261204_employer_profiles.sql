create table if not exists public.hrwala_employer_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null check (jsonb_typeof(payload) = 'object'),
  logo_data text,
  updated_at timestamptz not null default now()
);

alter table public.hrwala_employer_profiles enable row level security;
revoke all on public.hrwala_employer_profiles from anon, authenticated;
grant select, insert (id, payload, logo_data, updated_at),
  update (payload, logo_data, updated_at)
  on public.hrwala_employer_profiles to authenticated;

drop policy if exists "Authenticated users read employer profiles" on public.hrwala_employer_profiles;
create policy "Authenticated users read employer profiles"
  on public.hrwala_employer_profiles
  for select to authenticated
  using (true);

drop policy if exists "Employers insert own profile" on public.hrwala_employer_profiles;
create policy "Employers insert own profile"
  on public.hrwala_employer_profiles
  for insert to authenticated
  with check (id = auth.uid());

drop policy if exists "Employers update own profile" on public.hrwala_employer_profiles;
create policy "Employers update own profile"
  on public.hrwala_employer_profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

notify pgrst, 'reload schema';
