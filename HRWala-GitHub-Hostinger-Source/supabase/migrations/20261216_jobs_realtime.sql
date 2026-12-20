-- Refresh candidate job lists and employer dashboards as jobs change.
-- Table access remains controlled by the existing row-level security policies.
do $$
begin
  if not exists (
    select
      1
    from
      pg_publication_tables
    where
      pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'hrwala_jobs') then
  alter publication supabase_realtime
    add table public.hrwala_jobs;
end if;
end
$$;
