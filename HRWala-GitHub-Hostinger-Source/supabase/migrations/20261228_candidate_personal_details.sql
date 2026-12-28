-- Include supplied WhatsApp details only for viewers who already have full profile access.
-- Expand a selected card from the candidate's current saved profile, never its summary cache.
begin;
create or replace function public.hrwala_candidate_profile(p_candidate_id uuid)
returns table(id uuid,payload jsonb,photo_data text,updated_at timestamptz)
language sql stable security definer set search_path = '' as $$
 with candidate as (
   select p.id,p.payload,p.photo_data,p.updated_at,
     hrwala_private.can_view_candidate(p.id,false) as full_access
   from public.hrwala_candidate_profiles p
   join hrwala_private.account_roles r on r.id=p.id and r.role='candidate' and r.verified
   where p.id=p_candidate_id and p.payload->>'profileComplete'='true'
 )
 select c.id,
   coalesce((select jsonb_object_agg(e.key,e.value)
     from jsonb_each(c.payload) e where e.key in (
       'fullName','city','country','academics','certifications','professionEntries',
       'experiences','expertiseEntries','skillEntries','availability','noticePeriod',
       'license','licenseRegistration','videoUrl','profileComplete'
     ) or (c.full_access and e.key in (
       'address2','country2','contactCountry','whatsapp','whatsappCountry','gender','dob','age','cnic','maritalStatus','dependents'
     ))),'{}'::jsonb)
   || jsonb_build_object(
      'cvSections',coalesce((select jsonb_agg(s.section || jsonb_build_object('fields',s.fields) order by s.ordinality)
        from (
          select section,ordinality,
            (select jsonb_agg(f order by field_order)
             from jsonb_array_elements(hrwala_private.public_card_rows(section->'fields')) with ordinality f(f,field_order)
             where c.full_access or coalesce(f->>'label','') !~* 'address|personal|contact|phone|email|passport|cnic|birth|marital|dependents|reference') as fields
          from jsonb_array_elements(hrwala_private.public_card_rows(c.payload->'cvSections')) with ordinality sections(section,ordinality)
          where c.full_access or coalesce(section->>'title','') !~* 'address|personal|contact|phone|email|passport|cnic|birth|marital|dependents|reference'
        ) s where s.fields is not null),'[]'::jsonb),
      'email',hrwala_private.candidate_directory_contact(c.id,false),
      'contact',hrwala_private.candidate_directory_contact(c.id,true)
   ), c.photo_data,c.updated_at
 from candidate c;
$$;
revoke all on function public.hrwala_candidate_profile(uuid) from public;
grant execute on function public.hrwala_candidate_profile(uuid) to anon,authenticated;
comment on function public.hrwala_candidate_profile(uuid) is 'Current original professional profile with viewer-authorized personal/contact fields. Summary RPC remains compact.';
notify pgrst,'reload schema';
commit;
