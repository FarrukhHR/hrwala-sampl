-- Run AFTER the existing profile/directory migrations. PostgreSQL 15+.
-- Keeps the existing API names and columns; no frontend or UI change required.
begin;
create schema if not exists hrwala_private;
revoke all on schema hrwala_private from public, anon, authenticated;
grant usage on schema hrwala_private to authenticated;
create table if not exists hrwala_private.account_roles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text check (role in ('candidate', 'employer')),
  verified boolean not null default false
);
alter table hrwala_private.account_roles enable row level security;
revoke all on hrwala_private.account_roles from public, anon, authenticated;
create table if not exists public.hrwala_employee_cards (
  id uuid primary key references auth.users (id) on delete cascade,
  payload jsonb not null check (jsonb_typeof(payload) = 'object'),
  photo_data text,
  updated_at timestamptz not null
);
create table if not exists public.hrwala_employee_contacts (
  id uuid primary key references public.hrwala_employee_cards (id) on delete cascade,
  email text not null default '',
  contact text not null default ''
);
create table if not exists public.hrwala_employer_logo_cards (
  id uuid primary key references auth.users (id) on delete cascade,
  company_name text not null,
  logo_data text
);
create index if not exists hrwala_employee_cards_updated_idx on public.hrwala_employee_cards
  (updated_at desc, id);
alter table public.hrwala_employee_cards enable row level security;
alter table public.hrwala_employee_contacts enable row level security;
alter table public.hrwala_employer_logo_cards enable row level security;
revoke all on public.hrwala_employee_cards, public.hrwala_employee_contacts,
  public.hrwala_employer_logo_cards from public, anon, authenticated;
grant select on public.hrwala_employee_cards, public.hrwala_employee_contacts to anon, authenticated;
grant select on public.hrwala_employer_logo_cards to authenticated;
create or replace function hrwala_private.is_verified_employer ()
  returns boolean
  language sql
  stable
  security definer
  set search_path = ''
  as $$
  select
    exists (
      select
        1
      from
        hrwala_private.account_roles
      where
        id = (
          select
            auth.uid ())
          and role = 'employer'
          and verified);
$$;
revoke all on function hrwala_private.is_verified_employer () from public, anon, authenticated;
grant execute on function hrwala_private.is_verified_employer () to authenticated;
drop policy if exists "Public employee cards" on public.hrwala_employee_cards;
create policy "Public employee cards" on public.hrwala_employee_cards
  for select to anon, authenticated
  using (true);
drop policy if exists "Employee contact access" on public.hrwala_employee_contacts;
create policy "Employee contact access" on public.hrwala_employee_contacts
  for select to authenticated
  using (id = (
    select
      auth.uid ())
      or (
        select
          hrwala_private.is_verified_employer ()));
drop policy if exists "Authenticated company logos" on public.hrwala_employer_logo_cards;
create policy "Authenticated company logos" on public.hrwala_employer_logo_cards
  for select to authenticated
  using (true);
-- Only triggers/DB owner can publish the whitelist. Clients cannot edit these tables.
create or replace function hrwala_private.sync_employee_directory (user_id uuid)
  returns void
  language plpgsql
  security definer
  set search_path = ''
  as $$
declare
  account_record record;
  saved_role text;
begin
  select
    u.*,
    p.payload as profile_payload
  into
    account_record
  from
    auth.users u
    left join public.hrwala_candidate_profiles p on p.id = u.id
  where
    u.id = user_id;
  if not found then
    delete from public.hrwala_employee_cards
    where id = user_id;
    return;
  end if;
  insert into hrwala_private.account_roles (id, role, verified)
    values (user_id, case when account_record.raw_user_meta_data ->> 'portal_role' in
      ('candidate', 'employer') then
        account_record.raw_user_meta_data ->> 'portal_role'
      when exists (
        select
          1
        from
          public.hrwala_employer_profiles
        where
          id = user_id) then
        'employer'
      when account_record.profile_payload is not null then
        'candidate'
      else
        null
      end,
      account_record.email_confirmed_at is not null
      and account_record.deleted_at is null)
on conflict (id)
  do update set role = coalesce(hrwala_private.account_roles.role, excluded.role), verified = excluded.verified;
  select
    role
  into
    saved_role
  from
    hrwala_private.account_roles
  where
    id = user_id;
  if saved_role is distinct from 'candidate' or account_record.email_confirmed_at is null or
    account_record.deleted_at is not null then
    delete from public.hrwala_employee_cards
    where id = user_id;
    return;
  end if;
  insert into public.hrwala_employee_cards (id, payload, photo_data, updated_at)
  select
    u.id,
    jsonb_build_object('fullName', coalesce(nullif (p.payload ->> 'fullName',
      ''), nullif(u.raw_user_meta_data->>'full_name', ''), u.raw_user_meta_data ->> 'name'), 'city', coalesce(p.payload
      ->> 'city', ''), 'gender', coalesce(p.payload ->> 'gender',
      ''), 'age', coalesce(nullif (p.payload ->> 'age', ''),
      public.hrwala_directory_age (p.payload ->> 'dob')), 'academics',
      coalesce(p.payload -> 'academics', '[]'::jsonb), 'certifications',
      coalesce(p.payload -> 'certifications', '[]'::jsonb), 'professionEntries',
      coalesce(p.payload -> 'professionEntries', '[]'::jsonb), 'experiences',
      coalesce(p.payload -> 'experiences', '[]'::jsonb), 'expertiseEntries',
      coalesce(p.payload -> 'expertiseEntries', '[]'::jsonb), 'skillEntries',
      coalesce(p.payload -> 'skillEntries', '[]'::jsonb), 'license',
      coalesce(p.payload ->> 'license', p.payload ->> 'licenseRegistration', ''),
      'videoUrl', coalesce(p.payload ->> 'videoUrl', ''), 'profileComplete',
      coalesce(p.payload ->> 'profileComplete', 'false')),
    p.photo_data,
    coalesce(p.updated_at, u.created_at)
  from
    auth.users u
    left join public.hrwala_candidate_profiles p on p.id = u.id
  where
    u.id = user_id
    and coalesce(nullif (p.payload ->> 'fullName', ''),nullif(u.raw_user_meta_data->>'full_name',''), nullif (u.raw_user_meta_data
      ->> 'name', '')) is not null
  on conflict (id)
    do update set
      payload = excluded.payload,
      photo_data = excluded.photo_data,
      updated_at = excluded.updated_at;
  if not found then
    delete from public.hrwala_employee_cards
    where id = user_id;
    return;
  end if;
  insert into public.hrwala_employee_contacts (id, email, contact)
    values (user_id, coalesce(account_record.profile_payload ->> 'email',
      account_record.email, ''),coalesce(account_record.profile_payload->>'contact',''))
  on conflict (id)
    do update set
      email = excluded.email,
      contact = excluded.contact;
end;
$$;
revoke all on function hrwala_private.sync_employee_directory (uuid) from public, anon, authenticated;
create or replace function hrwala_private.sync_employer_logos (user_id uuid)
  returns void
  language plpgsql
  security definer
  set search_path = ''
  as $$
begin
  insert into public.hrwala_employer_logo_cards (id, company_name, logo_data)
  select
    id,
    coalesce(payload ->> 'companyName', ''),
    logo_data
  from
    public.hrwala_employer_profiles
  where
    id = user_id
    and payload ->> 'profileComplete' = 'true'
  on conflict (id)
    do update set
      company_name = excluded.company_name,
      logo_data = excluded.logo_data;
  if not found then
    delete from public.hrwala_employer_logo_cards
    where id = user_id;
  end if;
end;
$$;
revoke all on function hrwala_private.sync_employer_logos (uuid) from public, anon, authenticated;
create or replace function hrwala_private.refresh_directory_records ()
  returns trigger
  language plpgsql
  security definer
  set search_path = ''
  as $$
declare
  record_id uuid;
begin
  if tg_op = 'DELETE' then
    record_id := old.id;
  else
    record_id := new.id;
  end if;
  perform
    hrwala_private.sync_employee_directory (record_id);
  perform
    hrwala_private.sync_employer_logos (record_id);
  if tg_op = 'DELETE' then
    return old;
  else
    return new;
  end if;
end;
$$;
revoke all on function hrwala_private.refresh_directory_records () from public, anon, authenticated;
drop trigger if exists hrwala_sync_auth_directory on auth.users;
create trigger hrwala_sync_auth_directory
  after insert or update of raw_user_meta_data,
  email,
  email_confirmed_at,
  deleted_at or delete on auth.users for each row
  execute function hrwala_private.refresh_directory_records ();
drop trigger if exists hrwala_sync_candidate_directory on public.hrwala_candidate_profiles;
create trigger hrwala_sync_candidate_directory
  after insert or update or delete on public.hrwala_candidate_profiles for each row
  execute function hrwala_private.refresh_directory_records ();
drop trigger if exists hrwala_sync_employer_directory on public.hrwala_employer_profiles;
create trigger hrwala_sync_employer_directory
  after insert or update or delete on public.hrwala_employer_profiles for each row
  execute function hrwala_private.refresh_directory_records ();
do $$
declare
  account_id uuid;
begin
  for account_id in
  select
    id
  from
    auth.users loop
      perform
        hrwala_private.sync_employee_directory (account_id);
      perform
        hrwala_private.sync_employer_logos (account_id);
    end loop;
end;
$$;
-- These API views no longer reference auth.users or bypass underlying RLS.
create or replace view public.hrwala_employee_directory with ( security_invoker = true,
security_barrier = true
) as
select
  c.id,
  c.payload || jsonb_build_object(
    'email', coalesce(
      details.email, ''
), 'contact', coalesce(
      details.contact, ''
)
) as payload,
  c.photo_data,
  c.updated_at
from
  public.hrwala_employee_cards c
  left join public.hrwala_employee_contacts details on details.id = c.id;
revoke all on public.hrwala_employee_directory from public, anon, authenticated;
grant select on public.hrwala_employee_directory to anon, authenticated;
create or replace view public.hrwala_employer_logos with ( security_invoker = true,
security_barrier = true
) as
select
  id,
  company_name,
  logo_data
from
  public.hrwala_employer_logo_cards;
revoke all on public.hrwala_employer_logos from public, anon, authenticated;
grant select on public.hrwala_employer_logos to authenticated;
-- Preserve existing policy logic, roles and commands; evaluate auth helpers once.
-- Normalize existing scalar wrappers first so rerunning this is idempotent.
do $$
declare
  policy_record record;
  expression text;
  normalized text;
  command text;
  helper text;
  clause text;
begin
  for policy_record in
  select
    *
  from
    pg_policies
  where (schemaname = 'public'
    and tablename in ('hrwala_jobs', 'hrwala_job_applications', 'hrwala_messages', 'hrwala_candidate_profiles', 'hrwala_employer_profiles'))
    or (schemaname = 'storage'
      and tablename = 'objects'
      and policyname in ('Candidates upload application CVs', 'CV participants read', 'Candidates remove unattached CVs'))
      loop
	command := format('alter policy %I on %I.%I', policy_record.policyname, policy_record.schemaname,
	  policy_record.tablename);
        foreach clause in array array['using', 'with check'] loop
          if clause = 'using' then
            expression := policy_record.qual;
          else
            expression := policy_record.with_check;
          end if;
          if expression is null then
            continue;
          end if;
          normalized := expression;
          foreach helper in array array['uid', 'jwt'] loop
	    normalized := regexp_replace(normalized, '\(\s*SELECT\s+auth\.' || helper || '\(\)(\s+AS\s+\w+)?\s*\)',
	      'auth.' || helper || '()', 'gi');
	    normalized := replace(normalized, 'auth.' || helper || '()',
	      '(select auth.' || helper || '())');
          end loop;
          if normalized <> expression then
            command := command || ' ' || clause || ' (' || normalized || ')';
          end if;
        end loop;
	if command <> format('alter policy %I on %I.%I', policy_record.policyname, policy_record.schemaname,
	  policy_record.tablename) then
          execute command;
        end if;
      end loop;
end;
$$;
notify pgrst,
'reload schema';
commit;
