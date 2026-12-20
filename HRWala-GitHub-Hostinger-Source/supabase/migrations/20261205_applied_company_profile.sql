-- Share the same company profile with candidates who applied to its job.
-- Project only display fields; never return the full employer payload.
create or replace function public.hrwala_applied_company_profile (p_job_id text)
  returns jsonb
  language sql
  stable
  security definer
  set search_path = ''
  as $$
  select
    jsonb_build_object('profile', jsonb_build_object('companyName', coalesce(p.payload ->>
      'companyName', ''), 'contact', coalesce(p.payload ->> 'contact', ''),
      'email', coalesce(p.payload ->> 'email', ''), 'city',
      coalesce(p.payload ->> 'city', ''), 'ntn', coalesce(p.payload ->>
      'ntn', ''), 'sector', coalesce(p.payload ->> 'sector',
      ''), 'address', coalesce(p.payload ->> 'address', ''),
      'website', coalesce(p.payload ->> 'website', ''), 'overview',
      coalesce(p.payload ->> 'overview', '')), 'logoUrl', coalesce(p.logo_data,
      ''), 'bannerUrl', coalesce(p.payload ->> 'bannerUrl', ''))
  from
    public.hrwala_employer_profiles p
    join public.hrwala_jobs j on j.employer_id = p.id
  where
    j.id = p_job_id
    and p.payload ->> 'profileComplete' = 'true'
    and exists (
      select
        1
      from
        public.hrwala_job_applications a
      where
        a.job_id = j.id
        and a.candidate_id = auth.uid ());
$$;

revoke all on function public.hrwala_applied_company_profile (text) from public, anon;

grant execute on function public.hrwala_applied_company_profile (text) to authenticated;

notify pgrst,
'reload schema';
