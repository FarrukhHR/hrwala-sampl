-- Run in Supabase SQL Editor after the profile and security migrations.
-- Admin reporting only: never expose the Auth user list to website visitors.
begin;
create or replace view public.hrwala_admin_accounts with ( security_barrier = true
) as
with accounts as (
  select
    u.id,
    u.email,
    u.created_at,
    u.last_sign_in_at,
    u.email_confirmed_at,
    u.deleted_at,
    coalesce(nullif (e.payload ->> 'companyName', ''), nullif (c.payload ->> 'fullName',
      ''), nullif (u.raw_user_meta_data ->> 'full_name', ''), u.raw_user_meta_data
      ->> 'name') as display_name,
    r.role as registered_role,
    case when u.raw_user_meta_data ->> 'portal_role' in ('candidate', 'employer') then
      u.raw_user_meta_data ->> 'portal_role'
    end as metadata_role,
    c.id is not null as has_employee_profile,
    e.id is not null as has_employer_profile
  from
    auth.users u
    left join hrwala_private.account_roles r on r.id = u.id
    left join public.hrwala_candidate_profiles c on c.id = u.id
    left join public.hrwala_employer_profiles e on e.id = u.id
),
resolved as (
  select
    *,
    coalesce(registered_role, metadata_role, case when has_employee_profile
        and not has_employer_profile then
        'candidate'
      when has_employer_profile
        and not has_employee_profile then
        'employer'
      end) as portal_role
  from
    accounts
)
select
  id,
  display_name,
  email,
  case portal_role
  when 'candidate' then
    'Employee'
  when 'employer' then
    'Employer'
  else
    'Unassigned'
  end as account_type,
  portal_role,
  case when registered_role is not null then
    'Account role registry'
  when metadata_role is not null then
    'Signup metadata'
  when portal_role is not null then
    'Saved profile'
  else
    'Needs review'
  end as role_source,
  (has_employee_profile
    and has_employer_profile)
  or (registered_role is not null
    and metadata_role is not null
    and registered_role <> metadata_role)
  or (portal_role = 'candidate'
    and has_employer_profile)
  or (portal_role = 'employer'
    and has_employee_profile) as needs_role_review,
  email_confirmed_at is not null as email_verified,
  deleted_at is not null as deleted,
  created_at,
  last_sign_in_at
from
  resolved;
revoke all on public.hrwala_admin_accounts from public, anon, authenticated;
grant select on public.hrwala_admin_accounts to service_role;
comment on view public.hrwala_admin_accounts is 'Admin-only Employee/Employer account directory. candidate means Employee. Unassigned/conflicting roles need review; no account roles are modified.';
commit;

-- Run this to see all accounts, including new signups automatically:
select
  display_name,
  email,
  account_type,
  role_source,
  needs_role_review,
  email_verified,
  created_at
from
  public.hrwala_admin_accounts
where
  not deleted
order by
  created_at desc;
