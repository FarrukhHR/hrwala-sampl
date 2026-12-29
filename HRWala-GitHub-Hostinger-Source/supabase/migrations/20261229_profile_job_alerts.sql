begin;
alter table public.hrwala_activity_emails drop constraint if exists hrwala_activity_emails_kind_check;
alter table public.hrwala_activity_emails add constraint hrwala_activity_emails_kind_check check(kind in ('application_received','application_confirmed','application_status','message','job_match'));
alter table public.hrwala_alert_deliveries add column if not exists activity_id uuid references public.hrwala_activity_emails(id) on delete set null;
create table if not exists public.hrwala_profile_match_work (
 user_id uuid primary key references public.hrwala_candidate_profiles(id) on delete cascade,
 revision bigint not null default 1, claimed_revision bigint,
 state text not null default 'pending' check(state in ('pending','processing','done','failed')),
 attempts integer not null default 0, due_at timestamptz not null default now(),claimed_at timestamptz
);
alter table public.hrwala_profile_match_work enable row level security;
revoke all on public.hrwala_profile_match_work from public,anon,authenticated;
grant all on public.hrwala_profile_match_work to service_role;
create index if not exists hrwala_profile_match_due on public.hrwala_profile_match_work(state,due_at);
create or replace function hrwala_private.request_profile_match(target uuid) returns void
language sql security definer set search_path='' as $$
 insert into public.hrwala_profile_match_work(user_id) select id from public.hrwala_candidate_profiles where id=target
 on conflict(user_id) do update set revision=hrwala_profile_match_work.revision+1,
 state=case when hrwala_profile_match_work.state='processing' then 'processing' else 'pending' end,attempts=0,due_at=now();
$$;
create or replace function hrwala_private.profile_alert_changed() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if tg_op='UPDATE' and jsonb_build_array(new.payload->'profession',new.payload->'role',new.payload->'professionEntries',new.payload->'skillEntries',new.payload->'experiences') is not distinct from
 jsonb_build_array(old.payload->'profession',old.payload->'role',old.payload->'professionEntries',old.payload->'skillEntries',old.payload->'experiences') then return new; end if;
 -- First saved profile opts in automatically; never overwrite an existing user's explicit choices.
 insert into public.hrwala_alert_preferences(id,rule) values(new.id,'{"enabled":true,"email":true,"profileBased":true,"frequency":"Instant"}'::jsonb) on conflict(id) do nothing;
 perform hrwala_private.request_profile_match(new.id); return new;
end $$;
create or replace function hrwala_private.job_profile_alert_changed() returns trigger
language plpgsql security definer set search_path='' as $$
declare candidate record;
begin
 if new.status<>'Open' then return new; end if;
 if tg_op='UPDATE' and old.status=new.status and
 jsonb_build_array(new.payload->'jobTitle',new.payload->'experienceYears',new.payload->'skills',new.payload->'technicalSkills',new.payload->'location',new.payload->'country',new.payload->'jobType',new.payload->'salaryRange') is not distinct from
 jsonb_build_array(old.payload->'jobTitle',old.payload->'experienceYears',old.payload->'skills',old.payload->'technicalSkills',old.payload->'location',old.payload->'country',old.payload->'jobType',old.payload->'salaryRange') then return new; end if;
 for candidate in select p.id from public.hrwala_alert_preferences p join public.hrwala_candidate_profiles c on c.id=p.id
 where p.rule->>'enabled'='true' and p.rule->>'email'='true'
 loop perform hrwala_private.request_profile_match(candidate.id); end loop;
 return new;
end $$;
create or replace function hrwala_private.profile_alert_preference_changed() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if tg_op='UPDATE' and old.rule is not distinct from new.rule then return new; end if;
 perform hrwala_private.request_profile_match(new.id);return new;
end $$;
revoke all on function hrwala_private.request_profile_match(uuid),hrwala_private.profile_alert_changed(),hrwala_private.job_profile_alert_changed(),hrwala_private.profile_alert_preference_changed() from public,anon,authenticated;
drop trigger if exists hrwala_profile_auto_alert on public.hrwala_candidate_profiles;
create trigger hrwala_profile_auto_alert after insert or update of payload on public.hrwala_candidate_profiles for each row execute function hrwala_private.profile_alert_changed();
drop trigger if exists hrwala_job_auto_alert on public.hrwala_jobs;
create trigger hrwala_job_auto_alert after insert or update of payload,status on public.hrwala_jobs for each row execute function hrwala_private.job_profile_alert_changed();
drop trigger if exists hrwala_profile_alert_preference on public.hrwala_alert_preferences;
create trigger hrwala_profile_alert_preference after insert or update of rule on public.hrwala_alert_preferences for each row execute function hrwala_private.profile_alert_preference_changed();
create or replace function public.hrwala_claim_profile_matches(batch_size integer default 5)
returns setof public.hrwala_profile_match_work language sql security definer set search_path='' as $$
 with pending as(select user_id from public.hrwala_profile_match_work where attempts<5 and
 ((state='pending' and due_at<=now()) or(state='processing' and claimed_at<now()-interval '20 minutes'))
 order by due_at,user_id for update skip locked limit greatest(1,least(batch_size,10)))
 update public.hrwala_profile_match_work w set state='processing',claimed_revision=revision,claimed_at=now(),attempts=w.attempts+1 from pending p where w.user_id=p.user_id returning w.*;
$$;
create or replace function public.hrwala_finish_profile_match(target uuid,version bigint,success boolean,next_due timestamptz default null)
returns void language sql security definer set search_path='' as $$
 update public.hrwala_profile_match_work set state=case when revision<>version or next_due is not null then 'pending' when success then 'done' when attempts>=5 then 'failed' else 'pending' end,
 due_at=case when revision<>version then now() else coalesce(next_due,now()+interval '5 minutes') end,
 attempts=case when revision<>version or next_due is not null then 0 else attempts end where user_id=target and claimed_revision=version;
$$;
-- Atomically reserve each job once across manual and automatic email alerts and enqueue a compact digest.
create or replace function public.hrwala_queue_profile_jobs(target uuid,job_matches jsonb)
returns integer language plpgsql security definer set search_path='' as $$
declare pref jsonb; selected jsonb; event uuid; item record; ids text[]; key text;
begin
 select rule into pref from public.hrwala_alert_preferences where id=target for update;
 if pref->>'enabled' is distinct from 'true' or pref->>'email' is distinct from 'true' then return 0; end if;
 if jsonb_typeof(job_matches)<>'array' then return 0; end if;
 select jsonb_agg(jsonb_build_object('id',q.id,'title',q.payload->>'jobTitle','company',q.payload->>'companyName','location',q.payload->>'location','salary',q.payload->>'salaryRange','type',q.payload->>'jobType','matchedSkills',q.match->'matchedSkills','experienceMonths',q.match->'experienceMonths','requiredMonths',q.match->'requiredMonths') order by q.score desc,q.id)
 into selected from (
 select distinct on(j.id) j.id,j.payload,m.value as match,coalesce((m.value->>'score')::integer,0) as score
 from jsonb_array_elements(job_matches) m join public.hrwala_jobs j on j.id=m.value->>'id' and j.status='Open'
 where not exists(select 1 from public.hrwala_job_applications a where a.job_id=j.id and a.candidate_id=target)
 and not exists(select 1 from public.hrwala_alert_deliveries d where d.user_id=target and d.job_id=j.id and d.channel='email' and (d.status='sent' or d.activity_id is not null or d.status='pending' and d.attempt_at>now()-interval '20 minutes'))
 order by j.id,score desc limit 3) q;
 if selected is null then return 0; end if;
 select array_agg(value->>'id' order by value->>'id') into ids from jsonb_array_elements(selected);
 key:='profile-jobs:'||target||':'||md5(array_to_string(ids,','));
 insert into public.hrwala_activity_emails(event_key,recipient_id,kind,context) values(key,target,'job_match',jsonb_build_object('jobs',selected::text,'profileBased',coalesce(pref->>'profileBased','false'))) on conflict(event_key) do nothing returning id into event;
 if event is null then return 0; end if;
 for item in select value->>'id' as id from jsonb_array_elements(selected) loop
 insert into public.hrwala_alert_deliveries(user_id,job_id,channel,status,activity_id) values(target,item.id,'email','pending',event)
 on conflict(user_id,job_id,channel) do update set status='pending',attempt_at=now(),activity_id=event;
 end loop;
 return jsonb_array_length(selected);
end $$;
revoke all on function public.hrwala_claim_profile_matches(integer),public.hrwala_finish_profile_match(uuid,bigint,boolean,timestamptz),public.hrwala_queue_profile_jobs(uuid,jsonb) from public,anon,authenticated;
grant execute on function public.hrwala_claim_profile_matches(integer),public.hrwala_finish_profile_match(uuid,bigint,boolean,timestamptz),public.hrwala_queue_profile_jobs(uuid,jsonb) to service_role;
notify pgrst,'reload schema';
commit;
