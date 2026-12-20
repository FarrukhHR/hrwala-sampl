begin;
create table if not exists public.hrwala_profile_notices (
  id text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  message text not null,
  created_at timestamptz not null default now(),
  dismissed_at timestamptz
);
alter table public.hrwala_profile_notices enable row level security;
revoke all on public.hrwala_profile_notices from anon, authenticated;
grant select, update (dismissed_at) on public.hrwala_profile_notices to authenticated;
drop policy if exists "Read own profile notices" on public.hrwala_profile_notices;
drop policy if exists "Dismiss own profile notices" on public.hrwala_profile_notices;
create policy "Read own profile notices" on public.hrwala_profile_notices
  for select to authenticated
  using (user_id = (
    select
      auth.uid ()));
create policy "Dismiss own profile notices" on public.hrwala_profile_notices
  for update to authenticated
  using (user_id = (
    select
      auth.uid ()))
  with check (user_id = (
    select
      auth.uid ()));
do $$
declare
  target uuid;
  matches integer;
begin
  select
    count(*),
    min(id::text)::uuid
  into
    matches,
    target
  from
    public.hrwala_candidate_profiles
  where
    lower(trim(payload ->> 'fullName')) = 'adalat khan'
    and lower(payload ->> 'city')
    like '%yaseen madani%'
    and lower(payload ->> 'city')
    like '%rawalpindi%';
  if matches > 1 then
    raise exception 'Ambiguous candidate correction: multiple profiles match';
  end if;
  if matches = 1 then
    update
      public.hrwala_candidate_profiles
    set
      payload = jsonb_set(payload, '{city}', '"Rawalpindi"'),
      updated_at = now()
    where
      id = target;
    update
      public.hrwala_job_applications
    set
      payload = jsonb_set(jsonb_set(payload, '{candidateCity}', '"Rawalpindi"'), '{profile,draft,city}', '"Rawalpindi"')
    where
      candidate_id = target;
    insert into public.hrwala_profile_notices (id, user_id, message)
      values ('city-correction-20261218-' || target, target, 'We updated your location to Rawalpindi. Please enter your city name only. Complete home addresses are not accepted in the city field.')
    on conflict (id)
      do nothing;
  end if;
end
$$;
create or replace function public.hrwala_validate_candidate_city ()
  returns trigger
  language plpgsql
  set search_path = public
  as $$
declare
  field text;
  location text;
begin
  foreach field in array array['city', 'address2'] loop
    location := trim(coalesce(new.payload ->> field, ''));
    if location <> '' and (length(location) > 60 or location ~ '[0-9/#,]' or location ~*
      '\m(house|street|avenue|road|block|sector|lane|apartment|flat|plot|postal|postcode|near|opposite|dhoke|dhok|mohalla|colony)\M') then
      raise exception 'Enter your city name only. Complete home addresses are not accepted.'
        using errcode = '22023';
    end if;
  end loop;
  return new;
end
$$;
drop trigger if exists hrwala_candidate_city_validation on public.hrwala_candidate_profiles;
create trigger hrwala_candidate_city_validation
  before insert or update of payload on public.hrwala_candidate_profiles for each row
  execute function public.hrwala_validate_candidate_city ();
commit;
