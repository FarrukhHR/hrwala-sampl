-- HRwala security update. Run the entire file in this project's Supabase SQL Editor.
-- Requires existing jobs, applications and candidate/employer profile migrations.
-- Generated from migrations; includes support, messaging and Auth deletion fixes.
-- BEGIN 20261206_fix_security_advisors.sql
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
-- END 20261206_fix_security_advisors.sql
-- BEGIN 20261206_employee_direct_messages.sql
-- Requires 20261206_fix_security_advisors.sql. Directory messages do not create job applications.
begin;
create table if not exists public.hrwala_direct_threads (
  id uuid primary key default gen_random_uuid (),
  employer_id uuid not null references auth.users (id) on delete cascade,
  candidate_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (employer_id, candidate_id),
  check (employer_id <> candidate_id)
);
create table if not exists public.hrwala_direct_messages (
  id uuid primary key default gen_random_uuid (),
  thread_id uuid not null references public.hrwala_direct_threads (id) on delete cascade,
  sender_id uuid not null references auth.users (id) on delete cascade,
  body text not null check (length(trim(body)) between 1 and 5000),
  created_at timestamptz not null default now()
);
create index if not exists hrwala_direct_threads_candidate_idx on public.hrwala_direct_threads (candidate_id);
create index if not exists hrwala_direct_messages_thread_idx on public.hrwala_direct_messages
  (thread_id, created_at, id);
alter table public.hrwala_direct_threads enable row level security;
alter table public.hrwala_direct_messages enable row level security;
revoke all on public.hrwala_direct_threads, public.hrwala_direct_messages from public, anon, authenticated;
grant select on public.hrwala_direct_threads, public.hrwala_direct_messages to authenticated;
grant insert (employer_id, candidate_id) on public.hrwala_direct_threads to authenticated;
grant insert (id, thread_id, sender_id, body) on public.hrwala_direct_messages to authenticated;
drop policy if exists "Direct conversation participants" on public.hrwala_direct_threads;
create policy "Direct conversation participants" on public.hrwala_direct_threads
  for select to authenticated
  using (employer_id = (
    select
      auth.uid ())
      or candidate_id = (
        select
          auth.uid ()));
drop policy if exists "Employers start direct conversations" on public.hrwala_direct_threads;
create policy "Employers start direct conversations" on public.hrwala_direct_threads
  for insert to authenticated
  with check (employer_id = (
    select
      auth.uid ())
      and (
        select
          hrwala_private.is_verified_employer ())
          and exists (
            select
              1
            from
              public.hrwala_employee_cards c
            where
              c.id = hrwala_direct_threads.candidate_id));
drop policy if exists "Read direct messages" on public.hrwala_direct_messages;
create policy "Read direct messages" on public.hrwala_direct_messages
  for select to authenticated
  using (exists (
    select
      1
    from
      public.hrwala_direct_threads t
    where
      t.id = thread_id
      and (t.employer_id = (
        select
          auth.uid ())
          or t.candidate_id = (
            select
              auth.uid ()))));
drop policy if exists "Send direct messages" on public.hrwala_direct_messages;
create policy "Send direct messages" on public.hrwala_direct_messages
  for insert to authenticated
  with check (sender_id = (
    select
      auth.uid ())
      and exists (
        select
          1
        from
          public.hrwala_direct_threads t
        where
          t.id = thread_id
          and (t.employer_id = (
            select
              auth.uid ())
              or t.candidate_id = (
                select
                  auth.uid ()))));
create or replace function public.hrwala_start_employee_conversation (employee_id uuid)
  returns uuid
  language plpgsql
  security invoker
  set search_path = ''
  as $$
declare
  conversation uuid;
  current_employer uuid := auth.uid ();
begin
  if current_employer is null or not hrwala_private.is_verified_employer () then
    raise exception 'Please sign in to a verified employer account to message employees.'
      using errcode = '42501';
  end if;
  if employee_id = current_employer or not exists (
    select
      1
    from
      public.hrwala_employee_cards
    where
      id = employee_id) then
    raise exception 'Employee profile is unavailable.'
      using errcode = '22023';
  end if;
  insert into public.hrwala_direct_threads (employer_id, candidate_id)
    values (current_employer, employee_id)
  on conflict (employer_id, candidate_id)
    do nothing
  returning
    id
  into
    conversation;
  if conversation is null then
    select
      id
    into
      conversation
    from
      public.hrwala_direct_threads
    where
      employer_id = current_employer
      and candidate_id = employee_id;
  end if;
  return conversation;
end;
$$;
revoke all on function public.hrwala_start_employee_conversation (uuid) from public, anon, authenticated;
grant execute on function public.hrwala_start_employee_conversation (uuid) to authenticated;
create or replace function public.hrwala_list_direct_conversations ()
  returns table (
    id uuid,
    employer_id uuid,
    candidate_id uuid,
    candidate_name text,
    photo_url text,
    company_name text,
    created_at timestamptz)
  language sql
  stable
  security invoker
  set search_path = ''
  as $$
  select
    t.id,
    t.employer_id,
    t.candidate_id,
    coalesce(c.payload ->> 'fullName', 'Employee'),
    coalesce(c.photo_data, ''),
    coalesce(e.company_name, 'Employer'),
    t.created_at
  from
    public.hrwala_direct_threads t
  left join public.hrwala_employee_cards c on c.id = t.candidate_id
  left join public.hrwala_employer_logo_cards e on e.id = t.employer_id;
$$;
revoke all on function public.hrwala_list_direct_conversations () from public, anon, authenticated;
grant execute on function public.hrwala_list_direct_conversations () to authenticated;
do $$
begin
  alter publication supabase_realtime
    add table public.hrwala_direct_messages;
exception
  when duplicate_object then
    null;
end;
$$;
notify pgrst,
'reload schema';
commit;
-- END 20261206_employee_direct_messages.sql
-- BEGIN 20261206_help_and_feedback.sql
begin;
-- Admin roster allowed to read and reply to all support threads and view all feedback.
create table if not exists public.hrwala_support_admins (
  email text primary key,
  created_at timestamptz not null default now()
);
alter table public.hrwala_support_admins enable row level security;
revoke all on public.hrwala_support_admins from public, anon, authenticated;
insert into public.hrwala_support_admins (email)
  values ('hello@hrwala.net')
on conflict (email)
  do nothing;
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
        public.hrwala_support_admins
      where
        lower(email) = lower(coalesce(auth.jwt () ->> 'email', '')));
$$;
revoke all on function public.is_hrwala_support_admin () from public, anon;
grant execute on function public.is_hrwala_support_admin () to authenticated;
-- Async support conversation tickets for Employees & Employers.
create table if not exists public.hrwala_support_tickets (
  id uuid primary key default gen_random_uuid (),
  user_id uuid not null references auth.users (id) on delete cascade,
  portal_role text not null check (portal_role in ('candidate', 'employer')),
  user_name text not null default '',
  user_email text not null,
  category text not null default 'General Support',
  subject text not null check (char_length(trim(subject)) between 1 and 240),
  status text not null default 'open' check (status in ('open',
    'replied', 'closed')),
  last_sender text not null default 'user' check (last_sender in ('user',
    'admin')),
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists hrwala_support_tickets_user_idx on public.hrwala_support_tickets
  (user_id, last_message_at desc);
create index if not exists hrwala_support_tickets_status_idx on public.hrwala_support_tickets
  (status, last_message_at desc);
alter table public.hrwala_support_tickets enable row level security;
revoke all on public.hrwala_support_tickets from public, anon, authenticated;
grant select, insert, update on public.hrwala_support_tickets to authenticated;
drop policy if exists "Users read own support tickets" on public.hrwala_support_tickets;
create policy "Users read own support tickets" on public.hrwala_support_tickets
  for select to authenticated
  using (user_id = auth.uid ()
    or public.is_hrwala_support_admin ());
drop policy if exists "Users create own support tickets" on public.hrwala_support_tickets;
create policy "Users create own support tickets" on public.hrwala_support_tickets
  for insert to authenticated
  with check (user_id = auth.uid ()
  and status = 'open'
  and last_sender = 'user');
drop policy if exists "Admins update support tickets" on public.hrwala_support_tickets;
create policy "Admins update support tickets" on public.hrwala_support_tickets
  for update to authenticated
  using (public.is_hrwala_support_admin ())
  with check (public.is_hrwala_support_admin ());
-- Individual messages inside each support ticket.
create table if not exists public.hrwala_support_messages (
  id uuid primary key default gen_random_uuid (),
  ticket_id uuid not null references public.hrwala_support_tickets (id) on delete cascade,
  sender_type text not null check (sender_type in ('user', 'admin')),
  sender_id uuid not null references auth.users (id) on delete cascade,
  sender_name text not null default '',
  body text not null check (char_length(trim(body)) between 1 and 5000),
  created_at timestamptz not null default now()
);
create index if not exists hrwala_support_messages_ticket_idx on public.hrwala_support_messages
  (ticket_id, created_at asc);
alter table public.hrwala_support_messages enable row level security;
revoke all on public.hrwala_support_messages from public, anon, authenticated;
grant select, insert on public.hrwala_support_messages to authenticated;
drop policy if exists "Participants and admins read support messages" on public.hrwala_support_messages;
create policy "Participants and admins read support messages" on public.hrwala_support_messages
  for select to authenticated
  using (public.is_hrwala_support_admin ()
    or exists (
      select
        1
      from
        public.hrwala_support_tickets t
      where
        t.id = ticket_id
        and t.user_id = auth.uid ()));
drop policy if exists "Users post replies to own support tickets" on public.hrwala_support_messages;
create policy "Users post replies to own support tickets" on public.hrwala_support_messages
  for insert to authenticated
  with check (sender_type = 'user'
  and sender_id = auth.uid ()
  and exists (
    select
      1
    from
      public.hrwala_support_tickets t
    where
      t.id = ticket_id
      and t.user_id = auth.uid ()));
drop policy if exists "Admins post replies to support tickets" on public.hrwala_support_messages;
create policy "Admins post replies to support tickets" on public.hrwala_support_messages
  for insert to authenticated
  with check (sender_type = 'admin'
  and sender_id = auth.uid ()
  and public.is_hrwala_support_admin ());
-- Automatically keep parent ticket timestamps, last_sender, and status in sync on new messages.
create or replace function public.hrwala_sync_support_ticket_on_message ()
  returns trigger
  language plpgsql
  security definer
  set search_path = ''
  as $$
begin
  update
    public.hrwala_support_tickets
  set
    last_sender = new.sender_type,
    last_message_at = new.created_at,
    updated_at = new.created_at,
    status = case when new.sender_type = 'admin' then
      'replied'
    else
      'open'
    end
  where
    id = new.ticket_id;
  return new;
end;
$$;
revoke all on function public.hrwala_sync_support_ticket_on_message () from public, anon, authenticated;
drop trigger if exists hrwala_sync_support_ticket_on_message on public.hrwala_support_messages;
create trigger hrwala_sync_support_ticket_on_message
  after insert on public.hrwala_support_messages for each row
  execute function public.hrwala_sync_support_ticket_on_message ();
-- One-way Feedback & Suggestions submitted by Employees & Employers.
create table if not exists public.hrwala_feedback (
  id uuid primary key default gen_random_uuid (),
  user_id uuid not null references auth.users (id) on delete cascade,
  portal_role text not null check (portal_role in ('candidate', 'employer')),
  user_name text not null default '',
  user_email text not null,
  service_topic text not null default 'HRwala Platform',
  message text not null check (char_length(trim(message)) between 1 and 5000),
  created_at timestamptz not null default now()
);
create index if not exists hrwala_feedback_user_idx on public.hrwala_feedback (user_id, created_at desc);
create index if not exists hrwala_feedback_created_idx on public.hrwala_feedback (created_at desc);
alter table public.hrwala_feedback enable row level security;
revoke all on public.hrwala_feedback from public, anon, authenticated;
grant select, insert on public.hrwala_feedback to authenticated;
drop policy if exists "Users read own feedback and admins read all" on public.hrwala_feedback;
create policy "Users read own feedback and admins read all" on public.hrwala_feedback
  for select to authenticated
  using (user_id = auth.uid ()
    or public.is_hrwala_support_admin ());
drop policy if exists "Users submit own feedback" on public.hrwala_feedback;
create policy "Users submit own feedback" on public.hrwala_feedback
  for insert to authenticated
  with check (user_id = auth.uid ());
-- Enable Realtime updates where available.
do $$
begin
  alter publication supabase_realtime
    add table public.hrwala_support_tickets;
exception
  when duplicate_object then
    null;
  when undefined_object then
    null;
end
$$;
do $$
begin
  alter publication supabase_realtime
    add table public.hrwala_support_messages;
exception
  when duplicate_object then
    null;
  when undefined_object then
    null;
end
$$;
notify pgrst,
'reload schema';
commit;
-- END 20261206_help_and_feedback.sql
-- BEGIN 20261208_security_access_controls.sql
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
  foreach table_name in array array['hrwala_candidate_profiles', 'hrwala_employer_profiles', 'hrwala_job_applications',
    'hrwala_messages', 'hrwala_support_tickets', 'hrwala_support_messages', 'hrwala_feedback', 'hrwala_direct_threads',
    'hrwala_direct_messages'] loop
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
-- END 20261208_security_access_controls.sql
-- BEGIN 20261208_fix_user_deletion.sql
-- Fix Auth user deletion blocked by HRwala foreign keys.
-- This migration does NOT delete any users or existing records.
-- Future confirmed Auth deletions also remove their linked HRwala data.
begin;
do $$
declare
  link record;
  existing_constraint record;
begin
  for link in
  select
    *
  from (
    values ('hrwala_jobs', 'employer_id', 'auth', 'users', 'id'),
      ('hrwala_job_applications', 'candidate_id', 'auth', 'users', 'id'),
      ('hrwala_job_applications', 'job_id', 'public', 'hrwala_jobs', 'id'),
      ('hrwala_messages', 'sender_id', 'auth', 'users', 'id'))
	as links (table_name, column_name, target_schema, target_table, target_column)
    loop
      if to_regclass(format('public.%I', link.table_name)) is null then
        continue;
    end if;
    for existing_constraint in
    select
      c.conname,
      c.confdeltype
    from
      pg_constraint c
      join pg_attribute a on a.attrelid = c.conrelid
        and a.attnum = c.conkey[1]
    where
      c.contype = 'f'
      and array_length(c.conkey, 1) = 1
      and c.conrelid = to_regclass(format('public.%I', link.table_name))
      and c.confrelid = to_regclass(format('%I.%I', link.target_schema, link.target_table))
      and a.attname = link.column_name loop
        if existing_constraint.confdeltype = 'c' then
          continue;
        end if;
        execute format('alter table public.%I drop constraint %I', link.table_name, existing_constraint.conname);
	execute format('alter table public.%I add constraint %I foreign key (%I) references %I.%I(%I) on delete cascade', link.table_name, existing_constraint.conname,
	  link.column_name, link.target_schema, link.target_table, link.target_column);
      end loop;
  end loop;
end;
$$;
-- Cascaded profile deletes must never recreate a directory card for a user
-- whose Auth row has already been removed in the same transaction.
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
  if not exists (
    select
      1
    from
      auth.users
    where
      id = record_id) then
  delete from public.hrwala_employee_cards
  where id = record_id;
  delete from public.hrwala_employer_logo_cards
  where id = record_id;
else
  perform
    hrwala_private.sync_employee_directory (record_id);
  perform
    hrwala_private.sync_employer_logos (record_id);
end if;
  if tg_op = 'DELETE' then
    return old;
  else
    return new;
  end if;
end;
$$;
revoke all on function hrwala_private.refresh_directory_records () from public, anon, authenticated;
notify pgrst,
'reload schema';
commit;
-- END 20261208_fix_user_deletion.sql
