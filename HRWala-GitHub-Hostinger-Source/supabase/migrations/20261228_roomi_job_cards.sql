-- Preserve structured recommendations with each assistant reply; existing RLS is unchanged.
alter table public.chat_messages add column if not exists related_jobs jsonb not null default '[]'::jsonb;
do $$ begin
  if not exists (select 1 from pg_constraint where conrelid = 'public.chat_messages'::regclass and conname = 'chat_messages_related_jobs_array') then
    alter table public.chat_messages add constraint chat_messages_related_jobs_array check (jsonb_typeof(related_jobs) = 'array');
  end if;
end $$;
