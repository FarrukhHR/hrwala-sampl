begin;
-- Future activity only. Historical status emails are deliberately not replayed.
alter table public.hrwala_notification_preferences add column if not exists message_updates boolean not null default true;
create table if not exists public.hrwala_activity_emails (
 id uuid primary key default gen_random_uuid(),
 event_key text not null unique,
 recipient_id uuid not null references auth.users(id) on delete cascade,
 kind text not null check(kind in ('application_received','application_confirmed','application_status','message')),
 context jsonb not null default '{}' check(jsonb_typeof(context)='object'),
 delivery_status text not null default 'pending' check(delivery_status in ('pending','processing','sent','failed','skipped')),
 attempts integer not null default 0,
 next_attempt_at timestamptz not null default now(), claimed_at timestamptz,
 created_at timestamptz not null default now(), sent_at timestamptz,
 provider_id text, last_error text
);
create index if not exists hrwala_activity_pending_idx on public.hrwala_activity_emails(delivery_status,next_attempt_at);
alter table public.hrwala_activity_emails enable row level security;
revoke all on public.hrwala_activity_emails from public,anon,authenticated;
grant all on public.hrwala_activity_emails to service_role;
create or replace function hrwala_private.queue_application_activity() returns trigger
language plpgsql security definer set search_path='' as $$
declare j public.hrwala_jobs; c jsonb;
begin
 select * into j from public.hrwala_jobs where id=new.job_id;
 if j.id is null then return new; end if;
 c := jsonb_build_object('applicationId',new.id,'jobId',new.job_id,
 'jobTitle',left(coalesce(j.payload->>'jobTitle','Job application'),180),
 'companyName',left(coalesce(j.payload->>'companyName','Hiring team'),120),
 'candidateName',left(coalesce(new.payload->>'candidateName','A candidate'),100),
 'location',left(coalesce(j.payload->>'location',''),120),
 'jobType',left(coalesce(j.payload->>'jobType',''),60),
 'salary',left(coalesce(j.payload->>'salaryRange',''),150));
 insert into public.hrwala_activity_emails(event_key,recipient_id,kind,context) values
 ('application:'||new.id||':employer',j.employer_id,'application_received',c),
 ('application:'||new.id||':candidate',new.candidate_id,'application_confirmed',c)
 on conflict(event_key) do nothing;
 return new;
end $$;
create or replace function hrwala_private.queue_status_activity() returns trigger
language plpgsql security definer set search_path='' as $$
declare j public.hrwala_jobs; a public.hrwala_job_applications;
begin
 select * into a from public.hrwala_job_applications where id=new.application_id;
 select * into j from public.hrwala_jobs where id=a.job_id;
 insert into public.hrwala_activity_emails(event_key,recipient_id,kind,context)
 values('status:'||new.id,new.candidate_id,'application_status',jsonb_build_object(
 'applicationId',a.id,'jobId',a.job_id,'status',new.status,
 'jobTitle',left(coalesce(j.payload->>'jobTitle','Job application'),180),
 'companyName',left(coalesce(j.payload->>'companyName','Hiring team'),120)))
 on conflict(event_key) do nothing;
 -- This new worker owns delivery; do not send the same event through the legacy adapter.
 new.delivery_status := 'skipped';
 return new;
end $$;
create or replace function hrwala_private.queue_message_activity() returns trigger
language plpgsql security definer set search_path='' as $$
declare employer uuid; candidate uuid; target uuid; conversation text; app text; role_title text; company text;
begin
 if tg_table_name='hrwala_messages' then
   if new.application_status is not null then return new; end if;
   select j.employer_id,a.candidate_id,a.id,j.payload->>'jobTitle',j.payload->>'companyName'
   into employer,candidate,app,role_title,company
   from public.hrwala_job_applications a join public.hrwala_jobs j on j.id=a.job_id where a.id=new.application_id;
   conversation := app;
 else
   select t.employer_id,t.candidate_id into employer,candidate from public.hrwala_direct_threads t where t.id=new.thread_id;
   conversation := 'direct:'||new.thread_id;
 end if;
 if new.sender_id=employer then target:=candidate;
 elsif new.sender_id=candidate then target:=employer;
 else return new; end if;
 if target is null or target=new.sender_id then return new; end if;
 insert into public.hrwala_activity_emails(event_key,recipient_id,kind,context)
 values(tg_table_name||':'||new.id,target,'message',jsonb_build_object(
 'conversation',conversation,'recipientRole',case when target=employer then 'employer' else 'candidate' end,
 'jobTitle',left(coalesce(role_title,''),180),'companyName',left(coalesce(company,''),120)))
 on conflict(event_key) do nothing;
 return new;
end $$;
revoke all on function hrwala_private.queue_application_activity(),hrwala_private.queue_status_activity(),hrwala_private.queue_message_activity() from public,anon,authenticated;
drop trigger if exists hrwala_application_activity on public.hrwala_job_applications;
create trigger hrwala_application_activity after insert on public.hrwala_job_applications for each row execute function hrwala_private.queue_application_activity();
drop trigger if exists hrwala_status_activity on public.hrwala_application_status_emails;
create trigger hrwala_status_activity before insert on public.hrwala_application_status_emails for each row execute function hrwala_private.queue_status_activity();
drop trigger if exists hrwala_message_activity on public.hrwala_messages;
create trigger hrwala_message_activity after insert on public.hrwala_messages for each row execute function hrwala_private.queue_message_activity();
drop trigger if exists hrwala_direct_message_activity on public.hrwala_direct_messages;
create trigger hrwala_direct_message_activity after insert on public.hrwala_direct_messages for each row execute function hrwala_private.queue_message_activity();
create or replace function public.hrwala_claim_activity_emails(batch_size integer default 20)
returns setof public.hrwala_activity_emails language sql security definer set search_path='' as $$
 with pending as (
 select id from public.hrwala_activity_emails where attempts<5 and
 ((delivery_status in ('pending','failed') and next_attempt_at<=now()) or
 (delivery_status='processing' and claimed_at<now()-interval '20 minutes'))
 order by created_at,id for update skip locked limit greatest(1,least(batch_size,20)))
 update public.hrwala_activity_emails e set delivery_status='processing',attempts=e.attempts+1,claimed_at=now()
 from pending where e.id=pending.id returning e.*;
$$;
revoke all on function public.hrwala_claim_activity_emails(integer) from public,anon,authenticated;
grant execute on function public.hrwala_claim_activity_emails(integer) to service_role;
notify pgrst,'reload schema';
commit;
