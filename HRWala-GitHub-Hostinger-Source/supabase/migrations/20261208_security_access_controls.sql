-- Apply after 20261206_fix_security_advisors.sql, 20261206_help_and_feedback.sql
-- and 20261206_employee_direct_messages.sql. Adds restrictions, never broadens access.
begin;
create or replace function hrwala_private.is_verified_account ()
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
        auth.users
      where
        id = (
          select
            auth.uid ())
          and email_confirmed_at is not null
          and deleted_at is null);
$$;
revoke all on function hrwala_private.is_verified_account () from public, anon, authenticated;
grant execute on function hrwala_private.is_verified_account () to authenticated;
create or replace function hrwala_private.has_account_role (expected_role text)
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
        hrwala_private.account_roles r
        join auth.users u on u.id = r.id
      where
        r.id = (
          select
            auth.uid ())
          and r.role = expected_role
          and u.email_confirmed_at is not null
          and u.deleted_at is null);
$$;
revoke all on function hrwala_private.has_account_role (text) from public, anon, authenticated;
grant execute on function hrwala_private.has_account_role (text) to authenticated;
create or replace function hrwala_private.owns_support_identity (claimed_email text, claimed_role text)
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
        auth.users u
        join hrwala_private.account_roles r on r.id = u.id
      where
        u.id = (
          select
            auth.uid ())
          and u.email_confirmed_at is not null
          and u.deleted_at is null
          and lower(u.email) = lower(claimed_email)
          and r.role = claimed_role);
$$;
revoke all on function hrwala_private.owns_support_identity (text, text) from public, anon, authenticated;
grant execute on function hrwala_private.owns_support_identity (text, text) to authenticated;
-- Resolve admin identity from the verified account, not a stale client/JWT email.
create or replace function public.is_hrwala_support_admin ()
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
        public.hrwala_support_admins a
        join auth.users u on lower(a.email) = lower(u.email)
      where
        u.id = (
          select
            auth.uid ())
          and u.email_confirmed_at is not null
          and u.deleted_at is null);
$$;
revoke all on function public.is_hrwala_support_admin () from public, anon, authenticated;
grant execute on function public.is_hrwala_support_admin () to authenticated;
-- Restrictive policies compose with existing ownership/participant policies (AND).
do $$
declare
  table_name text;
  action text;
  role_name text;
  expression text;
begin
  foreach table_name in array array['hrwala_candidate_profiles', 'hrwala_employer_profiles', 'hrwala_job_applications', 'hrwala_messages',
    'hrwala_support_tickets', 'hrwala_support_messages', 'hrwala_feedback', 'hrwala_direct_threads', 'hrwala_direct_messages'] loop
    execute format('drop policy if exists "Verified accounts only" on public.%I', table_name);
    execute format('create policy "Verified accounts only" on public.%I as restrictive for all to authenticated using ((select hrwala_private.is_verified_account())) with check ((select hrwala_private.is_verified_account()))', table_name);
  end loop;
  foreach table_name in array array['hrwala_candidate_profiles', 'hrwala_employer_profiles', 'hrwala_jobs'] loop
    role_name := case when table_name = 'hrwala_candidate_profiles' then
      'candidate'
    else
      'employer'
    end;
    expression := format('(select hrwala_private.has_account_role(%L))', role_name);
    foreach action in array array['insert', 'update', 'delete'] loop
      execute format('drop policy if exists %I on public.%I', 'Role required for ' || action, table_name);
      execute format('create policy %I on public.%I as restrictive for %s to authenticated %s', 'Role required for ' || action, table_name, action, case when
	action = 'insert' then
          'with check (' || expression || ')'
        when action = 'delete' then
          'using (' || expression || ')'
        else
          'using (' || expression || ') with check (' || expression || ')'
        end);
    end loop;
  end loop;
end;
$$;
drop policy if exists "Candidate role required to apply" on public.hrwala_job_applications;
create policy "Candidate role required to apply" on public.hrwala_job_applications as restrictive
  for insert to authenticated
  with check ((
    select
      hrwala_private.has_account_role ('candidate')));
drop policy if exists "Employer role required to manage applications" on public.hrwala_job_applications;
create policy "Employer role required to manage applications" on public.hrwala_job_applications as restrictive
  for update to authenticated
  using ((
    select
      hrwala_private.has_account_role ('employer')))
  with check ((
    select
      hrwala_private.has_account_role ('employer')));
drop policy if exists "Verified support ticket identity" on public.hrwala_support_tickets;
create policy "Verified support ticket identity" on public.hrwala_support_tickets as restrictive
  for insert to authenticated
  with check (hrwala_private.owns_support_identity (user_email, portal_role));
drop policy if exists "Verified feedback identity" on public.hrwala_feedback;
create policy "Verified feedback identity" on public.hrwala_feedback as restrictive
  for insert to authenticated
  with check (hrwala_private.owns_support_identity (user_email, portal_role));
-- Notification deduplication is service-only; clients cannot claim deliveries.
create table if not exists hrwala_private.support_email_deliveries (
  delivery_key text primary key,
  claimed_at timestamptz not null default now()
);
alter table hrwala_private.support_email_deliveries enable row level security;
revoke all on hrwala_private.support_email_deliveries from public, anon, authenticated;
create or replace function public.hrwala_claim_support_notification (delivery_key text)
  returns boolean
  language plpgsql
  security definer
  set search_path = ''
  as $$
begin
  insert into hrwala_private.support_email_deliveries (delivery_key)
    values ($1)
  on conflict
    do nothing;
  return found;
end;
$$;
revoke all on function public.hrwala_claim_support_notification (text) from public, anon, authenticated;
grant execute on function public.hrwala_claim_support_notification (text) to service_role;
create or replace function public.hrwala_release_support_notification (delivery_key text)
  returns void
  language sql
  security definer
  set search_path = ''
  as $$
  delete from hrwala_private.support_email_deliveries d
  where d.delivery_key = $1;
$$;
revoke all on function public.hrwala_release_support_notification (text) from public, anon, authenticated;
grant execute on function public.hrwala_release_support_notification (text) to service_role;
-- Privacy settings must be enforced in the database, not only localStorage.
create table if not exists public.hrwala_candidate_privacy (
  id uuid primary key references auth.users (id) on delete cascade,
  visibility text not null default 'applications' check (visibility in ('applications', 'all')),
  show_phone boolean not null default false
);
alter table public.hrwala_candidate_privacy enable row level security;
revoke all on public.hrwala_candidate_privacy from public, anon, authenticated;
grant select, insert (id, visibility, show_phone), update (visibility, show_phone) on
  public.hrwala_candidate_privacy to authenticated;
drop policy if exists "Candidates manage own privacy" on public.hrwala_candidate_privacy;
create policy "Candidates manage own privacy" on public.hrwala_candidate_privacy
  for all to authenticated
  using (id = (
    select
      auth.uid ())
      and (
        select
          hrwala_private.has_account_role ('candidate')))
  with check (id = (
    select
      auth.uid ())
      and (
        select
          hrwala_private.has_account_role ('candidate')));
create or replace function hrwala_private.can_view_candidate (target_id uuid, phone boolean default false)
  returns boolean
  language sql
  stable
  security definer
  set search_path = ''
  as $$
  -- Positional arguments avoid collisions with auth.users.phone (a text column).
  select
    case when $1 = (
      select
        auth.uid ()) then
      true
    when not hrwala_private.has_account_role ('employer') then
      false
    else
      exists (
        select
          1
        from
          auth.users u
        left join public.hrwala_candidate_privacy p on p.id = u.id
      where
        u.id = $1
        and u.email_confirmed_at is not null
        and u.deleted_at is null
        and (not $2
          or coalesce(p.show_phone, false))
        and (coalesce(p.visibility, 'applications') = 'all'
          or exists (
            select
              1
            from
              public.hrwala_job_applications a
              join public.hrwala_jobs j on j.id = a.job_id
            where
              a.candidate_id = $1
              and j.employer_id = (
                select
                  auth.uid ()))))
    end;
$$;
revoke all on function hrwala_private.can_view_candidate (uuid, boolean) from public, anon, authenticated;
grant usage on schema hrwala_private to anon;
grant execute on function hrwala_private.can_view_candidate (uuid, boolean) to anon, authenticated;
drop policy if exists "Candidate directory privacy" on public.hrwala_employee_cards;
create policy "Candidate directory privacy" on public.hrwala_employee_cards as restrictive
  for select to anon, authenticated
  using (hrwala_private.can_view_candidate (id, false));
-- Never expose the raw phone column to an employer who was allowed email only.
drop policy if exists "Employee contact access" on public.hrwala_employee_contacts;
create policy "Employee contact access" on public.hrwala_employee_contacts
  for select to authenticated
  using (id = (
    select
      auth.uid ()));
create or replace function hrwala_private.candidate_directory_contact (target_id uuid, phone boolean)
  returns text
  language sql
  stable
  security definer
  set search_path = ''
  as $$
  select
    case when hrwala_private.can_view_candidate ($1, $2) then
      coalesce((
        select
          case when $2 then
            c.contact
          else
            c.email
          end
        from public.hrwala_employee_contacts c
        where
          c.id = $1), '')
    else
      ''
    end;
$$;
revoke all on function hrwala_private.candidate_directory_contact (uuid, boolean) from public,
  anon, authenticated;
grant execute on function hrwala_private.candidate_directory_contact (uuid, boolean) to anon, authenticated;
create or replace view public.hrwala_employee_directory with ( security_invoker = true,
security_barrier = true
) as
select
  c.id,
  c.payload || jsonb_build_object(
    'email', hrwala_private.candidate_directory_contact (
      c.id, false
), 'contact', hrwala_private.candidate_directory_contact (
      c.id, true
)
) as payload,
  c.photo_data,
  c.updated_at
from
  public.hrwala_employee_cards c;
-- The same phone choice applies to newly submitted profile snapshots.
create or replace function hrwala_private.protect_application_phone ()
  returns trigger
  language plpgsql
  security definer
  set search_path = ''
  as $$
begin
  if jsonb_typeof(new.payload #> '{profile,draft}') = 'object' and not coalesce((
    select
      show_phone
    from public.hrwala_candidate_privacy
    where
      id = new.candidate_id), false) then
    new.payload := jsonb_set(new.payload, '{profile,draft}', (new.payload #> '{profile,draft}') -
      'contact', false);
  end if;
  return new;
end;
$$;
revoke all on function hrwala_private.protect_application_phone () from public, anon, authenticated;
drop trigger if exists hrwala_protect_application_phone on public.hrwala_job_applications;
create trigger hrwala_protect_application_phone
  before insert on public.hrwala_job_applications for each row
  execute function hrwala_private.protect_application_phone ();
-- This optional business trigger was not installed in every project.
-- Harden it when present without requiring it for the security update.
do $$
begin
  if to_regprocedure('public.hrwala_decrement_job_vacancies()') is not null then
    execute 'alter function public.hrwala_decrement_job_vacancies() set search_path = ' '''';
  end if;
end;
$$;
notify pgrst,
'reload schema';
commit;
