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
