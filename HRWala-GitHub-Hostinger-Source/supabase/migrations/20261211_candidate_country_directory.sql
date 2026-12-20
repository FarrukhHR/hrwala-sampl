-- Profiles already store country in their JSON payload. Include it in the
-- existing public directory whitelist too, without exposing private fields.
begin;
do $$
declare
  definition text;
  marker text := '''city'', coalesce(p.payload->>''city'', '''')';
  account_id uuid;
begin
  definition := pg_get_functiondef('hrwala_private.sync_employee_directory(uuid)'::regprocedure);
  if position('''country'',' in definition) = 0 then
    if position(marker in definition) = 0 then
      raise exception 'Country directory migration: expected profile mapping not found. Check the existing sync_employee_directory function.';
    end if;
    definition := replace(definition, marker, '''country'', coalesce(p.payload->>''country'', ''''), ' || marker);
    execute definition;
  end if;
  if to_regprocedure('public.hrwala_applied_company_profile(text)') is not null then
    definition := pg_get_functiondef('public.hrwala_applied_company_profile(text)'::regprocedure);
    if position('''country'',' in definition) = 0 then
      if position(marker in definition) = 0 then
        raise exception 'Country migration: expected applied company profile mapping not found.';
      end if;
      execute replace(definition, marker, '''country'', coalesce(p.payload->>''country'', ''''), ' || marker);
    end if;
  end if;
  for account_id in
  select
    id
  from
    public.hrwala_candidate_profiles loop
      perform
        hrwala_private.sync_employee_directory (account_id);
    end loop;
end
$$;
commit;
