-- Deliver application inserts and status changes to authorized participants.
-- Existing SELECT policies still restrict candidate/employer access.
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
      and tablename = 'hrwala_job_applications') then
  alter publication supabase_realtime
    add table public.hrwala_job_applications;
end if;
end
$$;
