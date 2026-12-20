begin;
-- Account roles are selected at registration, not mutable authorization claims.
create or replace function public.hrwala_protect_account_role ()
  returns trigger
  language plpgsql
  set search_path = ''
  as $$
begin
  if old.raw_user_meta_data ->> 'portal_role' in ('candidate', 'employer') and
    (new.raw_user_meta_data ->> 'portal_role') is distinct from (old.raw_user_meta_data ->>
    'portal_role') then
    raise exception 'Account role cannot be changed after registration'
      using errcode = '42501';
  end if;
  return new;
end;
$$;
revoke all on function public.hrwala_protect_account_role () from public, anon, authenticated;
drop trigger if exists hrwala_protect_account_role on auth.users;
create trigger hrwala_protect_account_role
  before update of raw_user_meta_data on auth.users for each row
  execute function public.hrwala_protect_account_role ();
-- A nullable CHECK result previously allowed CV applications without a CV path.
alter table public.hrwala_job_applications
  drop constraint if exists hrwala_application_cv_required;
alter table public.hrwala_job_applications
  add constraint hrwala_application_cv_required check (kind <> 'cv' or (cv_path is not
    null and cv_path like candidate_id::text || '/%')) not valid;
-- Enforce limits even when an existing bucket predates its upload restrictions.
update
  storage.buckets
set
  public = false,
  file_size_limit = 4194304,
  allowed_mime_types = array['application/pdf']
where
  id = 'hrwala-application-cvs';
notify pgrst,
'reload schema';
commit;
