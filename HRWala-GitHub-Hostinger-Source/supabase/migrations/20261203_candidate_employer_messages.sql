begin;
create table if not exists public.hrwala_messages (
  id uuid primary key default gen_random_uuid (),
  application_id text not null references public.hrwala_job_applications (id) on delete cascade,
  sender_id uuid not null references auth.users (id),
  body text not null check (length(trim(body)) between 1 and 5000),
  created_at timestamptz not null default now()
);
create index if not exists hrwala_messages_application_idx on public.hrwala_messages
  (application_id, created_at);
alter table public.hrwala_messages enable row level security;
revoke all on public.hrwala_messages from anon, authenticated;
grant select, insert (id, application_id, sender_id, body) on public.hrwala_messages to authenticated;
drop policy if exists "Application participants read messages" on public.hrwala_messages;
create policy "Application participants read messages" on public.hrwala_messages
  for select to authenticated
  using (exists (
    select
      1
    from
      public.hrwala_job_applications application
    where
      application.id = hrwala_messages.application_id
      and (application.candidate_id = auth.uid ()
      or exists (
        select
          1
        from
          public.hrwala_jobs job
        where
          job.id = application.job_id
          and job.employer_id = auth.uid ()))));
drop policy if exists "Application participants send messages" on public.hrwala_messages;
create policy "Application participants send messages" on public.hrwala_messages
  for insert to authenticated
  with check (sender_id = auth.uid ()
  and exists (
    select
      1
    from
      public.hrwala_job_applications application
    where
      application.id = hrwala_messages.application_id
      and (application.candidate_id = auth.uid ()
      or exists (
        select
          1
        from
          public.hrwala_jobs job
        where
          job.id = application.job_id
          and job.employer_id = auth.uid ()))));
do $$
begin
  alter publication supabase_realtime
    add table public.hrwala_messages;
exception
  when duplicate_object then
    null;
end
$$;
notify pgrst,
'reload schema';
commit;
