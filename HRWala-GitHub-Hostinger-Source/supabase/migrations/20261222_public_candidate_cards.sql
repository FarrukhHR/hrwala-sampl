-- Public directory summaries only. Existing profile/contact RLS stays unchanged.
begin;

create or replace function hrwala_private.public_card_rows(value jsonb)
returns jsonb language plpgsql immutable set search_path = '' as $$
declare parsed jsonb;
begin
  if jsonb_typeof(value) = 'array' then return value; end if;
  if jsonb_typeof(value) = 'string' then
    parsed := (value #>> '{}')::jsonb;
    if jsonb_typeof(parsed) = 'array' then return parsed; end if;
  end if;
  return '[]'::jsonb;
exception when invalid_text_representation then return '[]'::jsonb;
end;
$$;
revoke all on function hrwala_private.public_card_rows(jsonb) from public, anon, authenticated;

create or replace function public.hrwala_public_candidate_cards(p_limit integer default 24, p_offset integer default 0)
returns table (id uuid, payload jsonb, photo_data text, updated_at timestamptz)
language sql stable security definer set search_path = '' as $$
  with cards as materialized (
    select c.id, c.payload, c.photo_data, c.updated_at,
      hrwala_private.public_card_rows(c.payload->'academics') as academics,
      hrwala_private.public_card_rows(c.payload->'certifications') as certificates,
      hrwala_private.public_card_rows(c.payload->'professionEntries') as professions,
      hrwala_private.public_card_rows(c.payload->'experiences') as experiences,
      hrwala_private.public_card_rows(c.payload->'skillEntries') as skills
    from public.hrwala_employee_cards c
    join hrwala_private.account_roles r on r.id = c.id and r.role = 'candidate' and r.verified
    where c.payload->>'profileComplete' = 'true'
      and nullif(btrim(c.payload->>'fullName'), '') is not null
    order by c.updated_at desc, c.id
    limit least(greatest(coalesce(p_limit, 24), 0), 100)
    offset greatest(coalesce(p_offset, 0), 0)
  )
  select c.id, jsonb_build_object(
    'fullName', c.payload->>'fullName',
    'city', coalesce(c.payload->>'city', ''),
    'headline', coalesce(nullif(c.experiences->0->>0, ''), nullif(c.experiences->0->>'designation', ''),
      nullif(c.professions->0->>0, ''), nullif(c.professions->0->>'profession', ''),
      nullif(c.academics->0->>1, ''), nullif(c.academics->0->>'fieldOfStudy', ''), 'Candidate'),
    'sector', coalesce(c.professions->0->>1, c.professions->0->>'sector', ''),
    'experienceYears', coalesce(nullif(c.professions->0->>2, ''), nullif(c.professions->0->>'experience', ''),
      c.experiences->0->>5, c.experiences->0->>'period', ''),
    'availability', coalesce(c.payload->>'availability', ''),
    'education', coalesce((select jsonb_agg(jsonb_build_array(
      coalesce(a->>0, a->>'degree', ''), coalesce(a->>1, a->>'fieldOfStudy', '')
    )) from jsonb_array_elements(c.academics) a), '[]'::jsonb),
    'certifications', coalesce((select jsonb_agg(jsonb_build_array(
      coalesce(a->>0, a->>'degree', ''), coalesce(a->>1, a->>'fieldOfStudy', '')
    )) from jsonb_array_elements(c.certificates) a), '[]'::jsonb),
    'skills', coalesce((select jsonb_agg(coalesce(s->>0, s->>'skill', ''))
      from jsonb_array_elements(c.skills) s), '[]'::jsonb)
  ), c.photo_data, c.updated_at
  from cards c order by c.updated_at desc, c.id;
$$;
revoke all on function public.hrwala_public_candidate_cards(integer, integer) from public;
grant execute on function public.hrwala_public_candidate_cards(integer, integer) to anon, authenticated;
comment on function public.hrwala_public_candidate_cards(integer, integer) is
  'Public professional cards only; no contact, identity documents, addresses, employment history, or raw profile payload.';
notify pgrst, 'reload schema';
commit;
