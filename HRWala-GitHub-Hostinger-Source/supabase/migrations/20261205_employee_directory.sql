-- The directory follows verified employee accounts automatically, including
-- accounts whose full profile is still in progress. Private profiles retain RLS.
create or replace function public.hrwala_directory_age (dob text)
  returns text
  language plpgsql
  stable
  set search_path = ''
  as $$
begin
  if dob is null or dob !~ '^\d{4}-\d{2}-\d{2}$' then
    return '';
  end if;
  return greatest (0, extract(year from age(current_date, dob::date)))::integer::text;
exception
  when invalid_datetime_format
    or datetime_field_overflow then
    return '';
end;

$$;

revoke all on function public.hrwala_directory_age (text) from public;

grant execute on function public.hrwala_directory_age (text) to anon, authenticated;

create or replace view public.hrwala_employee_directory with ( security_barrier = true
) as
select
  u.id,
  jsonb_build_object(
    'fullName', coalesce(
      nullif (
        p.payload ->> 'fullName', ''
), nullif (
        u.raw_user_meta_data ->> 'full_name', ''
), u.raw_user_meta_data ->> 'name'
), 'city', coalesce(
      p.payload ->> 'city', ''
), 'gender', coalesce(
      p.payload ->> 'gender', ''
), 'age', coalesce(
      nullif (
        p.payload ->> 'age', ''
), public.hrwala_directory_age (
        p.payload ->> 'dob'
)
), 'academics', coalesce(
      p.payload -> 'academics', '[]'::jsonb
), 'certifications', coalesce(
      p.payload -> 'certifications', '[]'::jsonb
), 'professionEntries', coalesce(
      p.payload -> 'professionEntries', '[]'::jsonb
), 'experiences', coalesce(
      p.payload -> 'experiences', '[]'::jsonb
), 'expertiseEntries', coalesce(
      p.payload -> 'expertiseEntries', '[]'::jsonb
), 'skillEntries', coalesce(
      p.payload -> 'skillEntries', '[]'::jsonb
), 'license', coalesce(
      p.payload ->> 'license', p.payload ->> 'licenseRegistration', ''
), 'videoUrl', coalesce(
      p.payload ->> 'videoUrl', ''
), 'profileComplete', coalesce(
      p.payload ->> 'profileComplete', 'false'
), 'email', case when auth.uid (
) is not null
  and auth.jwt (
) -> 'user_metadata' ->> 'portal_role' = 'employer' then
      coalesce(
        p.payload ->> 'email', u.email, ''
)
    else
      ''
    end, 'contact', case when auth.uid (
) is not null
  and auth.jwt (
) -> 'user_metadata' ->> 'portal_role' = 'employer' then
      coalesce(
        p.payload ->> 'contact', ''
)
    else
      ''
    end
) as payload,
  p.photo_data,
  coalesce(
    p.updated_at, u.created_at
) as updated_at
from
  auth.users u
  left join public.hrwala_candidate_profiles p on p.id = u.id
where
  u.email_confirmed_at is not null
  and u.deleted_at is null
  and (
    u.raw_user_meta_data ->> 'portal_role' = 'candidate'
    or (
      p.id is not null
      and coalesce(
        u.raw_user_meta_data ->> 'portal_role', ''
) <> 'employer'
))
  and coalesce(nullif (p.payload ->> 'fullName', ''), nullif (u.raw_user_meta_data ->>
    'full_name', ''), nullif (u.raw_user_meta_data ->> 'name', '')) is not
    null;

revoke all on public.hrwala_employee_directory from public;

grant select on public.hrwala_employee_directory to anon, authenticated;

notify pgrst,
'reload schema';
