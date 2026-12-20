-- Fix Auth user deletion blocked by HRwala foreign keys.
-- This migration does NOT delete any users or existing records.
-- Future confirmed Auth deletions also remove their linked HRwala data.
begin;
do $$
declare
  link record;
  existing_constraint record;
begin
  for link in
  select
    *
  from (
    values ('hrwala_jobs', 'employer_id', 'auth', 'users', 'id'),
      ('hrwala_job_applications', 'candidate_id', 'auth', 'users', 'id'),
      ('hrwala_job_applications', 'job_id', 'public', 'hrwala_jobs', 'id'),
      ('hrwala_messages', 'sender_id', 'auth', 'users', 'id')) as
	links (table_name, column_name, target_schema, target_table, target_column)
    loop
      if to_regclass(format('public.%I', link.table_name)) is null then
        continue;
    end if;
    for existing_constraint in
    select
      c.conname,
      c.confdeltype
    from
      pg_constraint c
      join pg_attribute a on a.attrelid = c.conrelid
        and a.attnum = c.conkey[1]
    where
      c.contype = 'f'
      and array_length(c.conkey, 1) = 1
      and c.conrelid = to_regclass(format('public.%I', link.table_name))
      and c.confrelid = to_regclass(format('%I.%I', link.target_schema, link.target_table))
      and a.attname = link.column_name loop
        if existing_constraint.confdeltype = 'c' then
          continue;
        end if;
        execute format('alter table public.%I drop constraint %I', link.table_name, existing_constraint.conname);
	execute format('alter table public.%I add constraint %I foreign key (%I) references %I.%I(%I) on delete cascade', link.table_name, existing_constraint.conname,
	  link.column_name, link.target_schema, link.target_table, link.target_column);
      end loop;
  end loop;
end;
$$;
-- Cascaded profile deletes must never recreate a directory card for a user
-- whose Auth row has already been removed in the same transaction.
create or replace function hrwala_private.refresh_directory_records ()
  returns trigger
  language plpgsql
  security definer
  set search_path = ''
  as $$
declare
  record_id uuid;
begin
  if tg_op = 'DELETE' then
    record_id := old.id;
  else
    record_id := new.id;
  end if;
  if not exists (
    select
      1
    from
      auth.users
    where
      id = record_id) then
  delete from public.hrwala_employee_cards
  where id = record_id;
  delete from public.hrwala_employer_logo_cards
  where id = record_id;
else
  perform
    hrwala_private.sync_employee_directory (record_id);
  perform
    hrwala_private.sync_employer_logos (record_id);
end if;
  if tg_op = 'DELETE' then
    return old;
  else
    return new;
  end if;
end;
$$;
revoke all on function hrwala_private.refresh_directory_records () from public, anon, authenticated;
notify pgrst,
'reload schema';
commit;
