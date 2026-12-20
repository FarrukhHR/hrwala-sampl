-- Platform administration. Run after the existing HRWala profile/security migrations.
begin;
create table if not exists public.hrwala_platform_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);
alter table public.hrwala_platform_admins enable row level security;
revoke all on public.hrwala_platform_admins from public, anon, authenticated;
grant all on public.hrwala_platform_admins to service_role;
create table if not exists public.hrwala_admin_audit (
  id bigint generated always as identity primary key,
  actor_id uuid not null,
  target_id uuid,
  action text not null,
  before_data jsonb,
  after_data jsonb,
  created_at timestamptz not null default now()
);
alter table public.hrwala_admin_audit enable row level security;
revoke all on public.hrwala_admin_audit from public, anon, authenticated;
grant all on public.hrwala_admin_audit to service_role;
grant usage, select on sequence public.hrwala_admin_audit_id_seq
  to service_role;
create table if not exists public.hrwala_admin_sessions (
  id uuid primary key,
  actor_id uuid not null references auth.users (id),
  target_id uuid not null references auth.users (id),
  session_id uuid,
  expires_at timestamptz not null,
  ended_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.hrwala_admin_sessions enable row level security;
revoke all on public.hrwala_admin_sessions from public, anon, authenticated;
grant all on public.hrwala_admin_sessions to service_role;
create or replace function public.is_hrwala_platform_admin ()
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
        public.hrwala_platform_admins a
        join auth.users u on u.id = a.user_id
      where
        u.id = (
          select
            auth.uid ())
          and lower(u.email) = lower(a.email)
          and u.email_confirmed_at is not null
          and u.deleted_at is null
          and (u.banned_until is null
            or u.banned_until < now()));
$$;
revoke all on function public.is_hrwala_platform_admin () from public, anon, authenticated;
grant execute on function public.is_hrwala_platform_admin () to authenticated;
create or replace function public.hrwala_grant_platform_admin (target uuid)
  returns void
  language plpgsql
  security definer
  set search_path = ''
  as $$
declare
  account auth.users;
begin
  select
    *
  into
    account
  from
    auth.users
  where
    id = target
    and deleted_at is null;
  if not found or lower(account.email) <> 'adminhrwala@gmail.com' or account.email_confirmed_at is null then
    raise exception 'Admin account is not eligible';
  end if;
  insert into public.hrwala_platform_admins (user_id, email)
    values (account.id, lower(account.email))
  on conflict (user_id)
    do update set
      email = excluded.email;
  update
    auth.users
  set
    raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"hrwala_platform_admin":true}'::jsonb
  where
    id = target;
end;
$$;
revoke all on function public.hrwala_grant_platform_admin (uuid) from public, anon, authenticated;
grant execute on function public.hrwala_grant_platform_admin (uuid) to service_role;
create or replace view hrwala_private.admin_user_index as
select
  u.id,
  u.email,
  u.created_at,
  u.last_sign_in_at,
  u.email_confirmed_at,
  case when a.user_id is not null then
    'admin'
  else
    coalesce(r.role, case when e.id is not null then
        'employer'
      when c.id is not null then
        'candidate'
      end, u.raw_user_meta_data ->> 'portal_role', 'unassigned')
  end as role,
  coalesce(nullif (e.payload ->> 'companyName', ''), nullif (c.payload ->> 'fullName',
    ''), nullif (u.raw_user_meta_data ->> 'full_name', ''), u.email) as name,
  coalesce(e.payload ->> 'city', c.payload ->> 'city', '') as city,
  coalesce(e.payload ->> 'profileComplete', c.payload ->> 'profileComplete', 'false') =
    'true' as profile_complete
from
  auth.users u
  left join hrwala_private.account_roles r on r.id = u.id
  left join public.hrwala_platform_admins a on a.user_id = u.id
  left join public.hrwala_candidate_profiles c on c.id = u.id
  left join public.hrwala_employer_profiles e on e.id = u.id
where
  u.deleted_at is null;
revoke all on hrwala_private.admin_user_index from public, anon, authenticated;
create or replace function public.hrwala_admin_user_page (search_text text default '',
  role_filter text default 'all', page_offset integer default 0, page_size integer
  default 30)
  returns jsonb
  language sql
  stable
  security definer
  set search_path = ''
  as $$
  with filtered as (
    select
      *
    from
      hrwala_private.admin_user_index
    where (role_filter = 'all'
      or role = role_filter)
    and (search_text = '' or strpos(lower(coalesce(email,'') || ' ' || coalesce(name, '') ||
      ' ' || coalesce(city, '')
),
lower(
  search_text)) > 0)),
page as (
  select
    *
  from
    filtered
  order by
    created_at desc,
    id offset greatest (0, page_offset)
  limit least (100, greatest (1, page_size)))
select
  jsonb_build_object('stats', (
      select
	jsonb_build_object('total', count(*), 'employers', count(*) filter (where role
	  = 'employer'), 'employees', count(*) filter (where role = 'candidate'),
	  'unassigned', count(*) filter (where role = 'unassigned'))
from hrwala_private.admin_user_index), 'count', (
  select
    count(*)
  from filtered), 'users', coalesce((
  select
    jsonb_agg(to_jsonb (page))
  from page), '[]'::jsonb));
$$;
revoke all on function public.hrwala_admin_user_page (text, text, integer, integer) from public,
  anon, authenticated;
grant execute on function public.hrwala_admin_user_page (text, text, integer, integer) to service_role;
create or replace function public.hrwala_admin_save_profile (actor uuid, target uuid, kind text,
  patch jsonb, expected_updated_at timestamptz)
  returns jsonb
  language plpgsql
  security definer
  set search_path = ''
  as $$
declare
  table_name text;
  old_payload jsonb;
  old_time timestamptz;
  new_payload jsonb;
  account_email text;
  saved_time timestamptz := clock_timestamp();
begin
  if not exists (
    select
      1
    from
      public.hrwala_platform_admins
    where
      user_id = actor) then
  raise exception 'Admin access required';
end if;
  if kind not in ('candidate', 'employer') or jsonb_typeof(patch) <> 'object' or
    octet_length(patch::text) > 1048576 then
    raise exception 'Invalid profile';
  end if;
  select
    email
  into
    account_email
  from
    auth.users
  where
    id = target
    and deleted_at is null;
  if account_email is null then
    raise exception 'Account not found';
  end if;
  if not exists (
    select
      1
    from
      hrwala_private.admin_user_index
    where
      id = target
      and role = kind) then
  raise exception 'Account role mismatch';
end if;
  table_name := case when kind = 'candidate' then
    'hrwala_candidate_profiles'
  else
    'hrwala_employer_profiles'
  end;
  execute format('select payload,updated_at from public.%I where id=$1 for update', table_name) into old_payload,
  old_time
  using target;
  if old_time is distinct from expected_updated_at then
    raise exception 'Profile changed since it was opened. Refresh before saving.';
  end if;
  new_payload := coalesce(old_payload, '{}'::jsonb) || patch ||
    jsonb_build_object('email', account_email);
  execute format('insert into public.%I(id,payload,updated_at) values($1,$2,$3) on conflict(id) do update set payload=excluded.payload,updated_at=excluded.updated_at', table_name)
  using target, new_payload, saved_time;
  insert into public.hrwala_admin_audit (actor_id, target_id, action, before_data, after_data)
    values (actor, target, 'save_' || kind || '_profile', old_payload, new_payload);
  return jsonb_build_object('payload', new_payload, 'updated_at', saved_time);
end;
$$;
revoke all on function public.hrwala_admin_save_profile (uuid, uuid, text, jsonb, timestamptz) from
  public, anon, authenticated;
grant execute on function public.hrwala_admin_save_profile (uuid, uuid, text, jsonb, timestamptz)
  to service_role;
create or replace function public.hrwala_admin_end_session (actor uuid, session_key uuid)
  returns void
  language plpgsql
  security definer
  set search_path = ''
  as $$
declare
  entry public.hrwala_admin_sessions;
begin
  select
    *
  into
    entry
  from
    public.hrwala_admin_sessions
  where
    id = session_key
    and actor_id = actor
  for update;
  if not found then
    return;
  end if;
  if entry.session_id is not null then
    delete from auth.sessions
    where id = entry.session_id
      and user_id = entry.target_id;
  end if;
  update
    public.hrwala_admin_sessions
  set
    ended_at = now()
  where
    id = session_key;
  insert into public.hrwala_admin_audit (actor_id, target_id, action)
    values (actor, entry.target_id, 'end_dashboard_session');
end;
$$;
revoke all on function public.hrwala_admin_end_session (uuid, uuid) from public, anon, authenticated;
grant execute on function public.hrwala_admin_end_session (uuid, uuid) to service_role;
-- Bind an existing verified account; the setup script also handles a newly created account.
do $$
declare
  target uuid;
begin
  select
    id
  into
    target
  from
    auth.users
  where
    lower(email) = 'adminhrwala@gmail.com'
    and email_confirmed_at is not null
    and deleted_at is null;
  if target is not null then
    perform
      public.hrwala_grant_platform_admin (target);
  end if;
end;
$$;
commit;
