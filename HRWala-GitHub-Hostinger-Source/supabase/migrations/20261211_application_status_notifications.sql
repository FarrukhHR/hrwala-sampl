begin;
create table if not exists public.hrwala_notification_preferences (
  id uuid primary key references auth.users (id) on delete cascade,
  application_updates boolean not null default true
);
alter table public.hrwala_notification_preferences enable row level security;
revoke all on public.hrwala_notification_preferences from public, anon, authenticated;
grant select, insert, update on public.hrwala_notification_preferences to authenticated;
grant all on public.hrwala_notification_preferences to service_role;
drop policy if exists "Own notification preferences" on public.hrwala_notification_preferences;
create policy "Own notification preferences" on public.hrwala_notification_preferences
  for all to authenticated
  using (id = (
    select
      auth.uid ())
      and hrwala_private.is_verified_account ())
  with check (id = (
    select
      auth.uid ())
      and hrwala_private.is_verified_account ());
alter table public.hrwala_messages
  add column if not exists application_status text check (application_status in ('Applied',
    'Viewed', 'Shortlisted', 'Interviewed', 'Hired', 'Rejected'));
create table if not exists public.hrwala_application_status_emails (
  id uuid primary key references public.hrwala_messages (id) on delete cascade,
  application_id text not null references public.hrwala_job_applications (id) on delete cascade,
  candidate_id uuid not null references auth.users (id) on delete cascade,
  status text not null,
  subject text not null,
  body text not null,
  delivery_status text not null default 'pending' check (delivery_status in ('pending',
    'processing', 'sent', 'failed', 'skipped')),
  attempts integer not null default 0,
  next_attempt_at timestamptz not null default now(),
  claimed_at timestamptz,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);
create index if not exists hrwala_status_email_pending_idx on
  public.hrwala_application_status_emails (delivery_status, next_attempt_at);
alter table public.hrwala_application_status_emails enable row level security;
revoke all on public.hrwala_application_status_emails from public, anon, authenticated;
grant all on public.hrwala_application_status_emails to service_role;
create or replace function hrwala_private.notify_application_status_change ()
  returns trigger
  language plpgsql
  security definer
  set search_path = ''
  as $$
declare
  employer uuid;
  company text;
  role_title text;
  person text;
  copy text;
  event_id uuid := gen_random_uuid ();
begin
  if new.status is not distinct from old.status then
    return new;
  end if;
  select
    j.employer_id,
    coalesce(nullif (j.payload ->> 'companyName', ''),'The hiring team'),coalesce(nullif(j.payload->>'jobTitle',''), 'this position')
  into
    employer,
    company,
    role_title
  from
    public.hrwala_jobs j
  where
    j.id = new.job_id;
  if employer is null then
    return new;
  end if;
  person :=
  left (coalesce(nullif (trim(new.payload ->> 'candidateName'), ''), 'there'),
    100);
  company :=
  left (company,
    120);
  role_title :=
  left (role_title,
    180);
  copy := case new.status
  when 'Viewed' then
    format('Your application for %s at %s has been reviewed. Thank you for your interest. Any further updates will be shared in this conversation.', role_title, company)
  when 'Shortlisted' then
    format('Congratulations! You have been shortlisted for %s at %s. We appreciate the experience and skills you bring. Please keep an eye on this conversation for the next steps.', role_title, company)
  when 'Interviewed' then
    format('Your application for %s at %s has moved to the interview stage. Please check this conversation for interview arrangements, or ask the hiring team to confirm the date, time and format.', role_title, company)
  when 'Hired' then
    format('Congratulations! The hiring team at %s has marked your application for %s as hired. Please confirm your offer, joining date and onboarding details directly with the hiring team in this conversation.', company, role_title)
  when 'Rejected' then
    format('Thank you for applying for %s at %s. After careful consideration, the hiring team will not be progressing your application for this position. We appreciate your time and wish you every success in your career search.', role_title, company)
  when 'Applied' then
    format('Your application for %s at %s has been moved back to the application stage. The hiring team can share any further information in this conversation.', role_title, company)
  else
    null
  end;
  if copy is null then
    return new;
  end if;
  copy := format(E'Application update: %s\n\nHi %s,\n\n%s\n\nBest regards,\n%s hiring team\n\nAutomatic HRwala application update.', new.status, person, copy, company);
  insert into public.hrwala_messages (id, application_id, sender_id, body, application_status)
    values (event_id, new.id, employer, copy, new.status);
  insert into public.hrwala_application_status_emails (id, application_id, candidate_id, status, subject, body)
    values (event_id, new.id, new.candidate_id, new.status, format('%s - %s | HRwala', new.status,
      role_title), copy);
  return new;
end;
$$;
revoke all on function hrwala_private.notify_application_status_change () from public, anon, authenticated;
drop trigger if exists hrwala_application_status_notification on public.hrwala_job_applications;
create trigger hrwala_application_status_notification
  after update of status on public.hrwala_job_applications for each row
  execute function hrwala_private.notify_application_status_change ();
create or replace function public.hrwala_claim_status_emails (batch_size integer default 50)
  returns setof public.hrwala_application_status_emails
  language sql
  security definer
  set search_path = ''
  as $$
  with pending as (
    select
      id
    from
      public.hrwala_application_status_emails
    where
      attempts < 5
      and ((delivery_status in ('pending', 'failed')
          and next_attempt_at <= now())
        or (delivery_status = 'processing'
          and claimed_at < now() - interval '20 minutes'))
    order by
      created_at,
      id
    for update
      skip locked
    limit greatest (1, least (batch_size, 100)))
update
  public.hrwala_application_status_emails e
set
  delivery_status = 'processing',
  attempts = e.attempts + 1,
  claimed_at = now()
from
  pending
where
  e.id = pending.id
returning
  e.*;
$$;
revoke all on function public.hrwala_claim_status_emails (integer) from public, anon, authenticated;
grant execute on function public.hrwala_claim_status_emails (integer) to service_role;
notify pgrst,
'reload schema';
commit;
