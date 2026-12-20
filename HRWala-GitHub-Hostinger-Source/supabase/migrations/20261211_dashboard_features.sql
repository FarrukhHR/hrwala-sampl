begin;
create table if not exists public.hrwala_alert_preferences (
  id uuid primary key references auth.users (id) on delete cascade,
  rule jsonb not null default '{}'::jsonb check (jsonb_typeof(rule) = 'object'),
  updated_at timestamptz not null default now()
);
alter table public.hrwala_alert_preferences enable row level security;
revoke all on public.hrwala_alert_preferences from public, anon, authenticated;
grant select, insert, update, delete on public.hrwala_alert_preferences to authenticated;
grant all on public.hrwala_alert_preferences to service_role;
drop policy if exists "Own alert preferences" on public.hrwala_alert_preferences;
create policy "Own alert preferences" on public.hrwala_alert_preferences
  for all to authenticated
  using (id = (
    select
      auth.uid ())
      and hrwala_private.is_verified_account ())
  with check (id = (
    select
      auth.uid ())
      and hrwala_private.is_verified_account ());
create table if not exists public.hrwala_alert_deliveries (
  user_id uuid not null references auth.users (id) on delete cascade,
  job_id text not null references public.hrwala_jobs (id) on delete cascade,
  channel text not null check (channel in ('email', 'whatsapp')),
  status text not null default 'pending' check (status in ('pending', 'sent',
    'failed')),
  sent_at timestamptz,
  attempt_at timestamptz not null default now(),
  primary key (user_id, job_id, channel)
);
alter table public.hrwala_alert_deliveries enable row level security;
revoke all on public.hrwala_alert_deliveries from public, anon, authenticated;
grant all on public.hrwala_alert_deliveries to service_role;
create table if not exists public.hrwala_account_links (
  candidate_id uuid primary key references auth.users (id) on delete cascade,
  employer_id uuid not null unique references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  check (candidate_id <> employer_id)
);
create table if not exists public.hrwala_account_link_tickets (
  token_hash text primary key,
  source_id uuid not null references auth.users (id) on delete cascade,
  expires_at timestamptz not null default now() + interval '15 minutes'
);
alter table public.hrwala_account_links enable row level security;
alter table public.hrwala_account_link_tickets enable row level security;
revoke all on public.hrwala_account_links, public.hrwala_account_link_tickets from public, anon,
  authenticated;
grant all on public.hrwala_account_links, public.hrwala_account_link_tickets to service_role;
create or replace function public.hrwala_control_role (target uuid)
  returns text
  language sql
  stable
  security definer
  set search_path = ''
  as $$
  select
    r.role
  from
    hrwala_private.account_roles r
    join auth.users u on u.id = r.id
  where
    r.id = $1
    and u.email_confirmed_at is not null
    and u.deleted_at is null;
$$;
revoke all on function public.hrwala_control_role (uuid) from public, anon, authenticated;
grant execute on function public.hrwala_control_role (uuid) to service_role;
create or replace function public.hrwala_complete_account_link (ticket_hash text, target uuid)
  returns void
  language plpgsql
  security definer
  set search_path = ''
  as $$
declare
  source uuid;
  source_role text;
  target_role text;
  candidate uuid;
  employer uuid;
begin
  select
    source_id
  into
    source
  from
    public.hrwala_account_link_tickets
  where
    token_hash = $1
    and expires_at > now()
  for update;
  if source is null or source = $2 then
    raise exception 'Invalid or expired linking request';
  end if;
  source_role := public.hrwala_control_role (source);
  target_role := public.hrwala_control_role ($2);
  if source_role is null or target_role is null or source_role = target_role then
    raise exception 'Use separate candidate and employer accounts';
  end if;
  if (
    select
      lower(email)
    from
      auth.users
    where
      id = source) = (
  select
    lower(email)
  from
    auth.users
  where
    id = $2) then
    raise exception 'Use different email addresses';
  end if;
  candidate := case when source_role = 'candidate' then
    source
  else
    $2
  end;
  employer := case when source_role = 'employer' then
    source
  else
    $2
  end;
  insert into public.hrwala_account_links (candidate_id, employer_id)
    values (candidate, employer);
  delete from public.hrwala_account_link_tickets
  where token_hash = $1;
end;
$$;
revoke all on function public.hrwala_complete_account_link (text, uuid) from public, anon, authenticated;
grant execute on function public.hrwala_complete_account_link (text, uuid) to service_role;
create or replace function public.hrwala_owned_storage (target uuid)
  returns table (
    bucket_id text,
    name text)
  language sql
  stable
  security definer
  set search_path = ''
  as $$
  select
    o.bucket_id,
    o.name
  from
    storage.objects o
  where
    coalesce(to_jsonb (o) ->> 'owner_id', to_jsonb (o) ->> 'owner') = $1::text
    or (o.bucket_id in ('hrwala-account-media', 'hrwala-application-cvs')
      and split_part(o.name, '/', 1) = $1::text);
$$;
revoke all on function public.hrwala_owned_storage (uuid) from public, anon, authenticated;
grant execute on function public.hrwala_owned_storage (uuid) to service_role;
-- Existing applications receive a viewable snapshot from their associated job.
-- Future applications save the job snapshot at submission time in the client.
update
  public.hrwala_job_applications a
set
  payload = jsonb_set(a.payload, '{jobSnapshot}', j.payload || jsonb_build_object('id',
    j.id, 'status', j.status, 'postedAt', j.created_at))
from
  public.hrwala_jobs j
where
  a.job_id = j.id
  and not (a.payload ? 'jobSnapshot');
-- Show registered candidates to verified employers by default; preserve explicit opt-outs.
alter table public.hrwala_candidate_privacy
  alter column visibility set default 'all';
create or replace function hrwala_private.can_view_candidate (target_id uuid, phone boolean default false)
  returns boolean
  language sql
  stable
  security definer
  set search_path = ''
  as $$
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
        and (coalesce(p.visibility, 'all') = 'all'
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
do $$declare item record;begin for item in select id from auth.users where email_confirmed_at is not null and deleted_at is null loop perform hrwala_private.sync_employee_directory(item.id);end loop;end;$$;
create or replace function public.hrwala_claim_job_alert (target uuid, job text, delivery_channel text)
  returns boolean
  language plpgsql
  security definer
  set search_path = ''
  as $$
declare
  claimed boolean;
begin
  insert into public.hrwala_alert_deliveries (user_id, job_id, channel)
    values ($1, $2, $3)
  on conflict (user_id, job_id, channel)
    do update set
      status = 'pending',
      attempt_at = now()
    where
      public.hrwala_alert_deliveries.status = 'failed'
      or (public.hrwala_alert_deliveries.status = 'pending'
        and public.hrwala_alert_deliveries.attempt_at < now() - interval '20 minutes')
    returning
      true
    into
      claimed;
  return coalesce(claimed, false);
end;
$$;
revoke all on function public.hrwala_claim_job_alert (uuid, text, text) from public, anon, authenticated;
grant execute on function public.hrwala_claim_job_alert (uuid, text, text) to service_role;
create table if not exists public.hrwala_search_interests (
  id uuid primary key references auth.users (id) on delete cascade,
  queries jsonb not null default '[]'::jsonb check (jsonb_typeof(queries) =
    'array' and jsonb_array_length(queries) <= 40),
  updated_at timestamptz not null default now()
);
alter table public.hrwala_search_interests enable row level security;
revoke all on public.hrwala_search_interests from public, anon, authenticated;
grant select, insert, update, delete on public.hrwala_search_interests to authenticated;
drop policy if exists "Own search interests" on public.hrwala_search_interests;
create policy "Own search interests" on public.hrwala_search_interests
  for all to authenticated
  using (id = (
    select
      auth.uid ())
      and hrwala_private.is_verified_account ())
  with check (id = (
    select
      auth.uid ())
      and hrwala_private.is_verified_account ());
create table if not exists public.hrwala_ai_search_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  bucket timestamptz not null,
  calls integer not null default 0,
  primary key (user_id, bucket)
);
alter table public.hrwala_ai_search_usage enable row level security;
revoke all on public.hrwala_ai_search_usage from public, anon, authenticated;
grant all on public.hrwala_ai_search_usage to service_role;
create or replace function public.hrwala_claim_ai_search (target uuid)
  returns boolean
  language plpgsql
  security definer
  set search_path = ''
  as $$
declare
  total integer;
begin
  insert into public.hrwala_ai_search_usage (user_id, bucket, calls)
    values ($1, date_trunc('hour', now()), 1)
  on conflict (user_id, bucket)
    do update set
      calls = public.hrwala_ai_search_usage.calls + 1
    returning
      calls
    into
      total;
  return total <= 30;
end;
$$;
revoke all on function public.hrwala_claim_ai_search (uuid) from public, anon, authenticated;
grant execute on function public.hrwala_claim_ai_search (uuid) to service_role;
notify pgrst,
'reload schema';
commit;
