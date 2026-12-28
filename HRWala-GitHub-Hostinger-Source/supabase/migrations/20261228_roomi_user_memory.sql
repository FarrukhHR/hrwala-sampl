-- Small per-account career preference memory, separate from conversation history.
create table if not exists public.hrwala_roomi_memory (
  user_id uuid primary key references auth.users(id) on delete cascade,
  memory jsonb not null default '{}'::jsonb check (jsonb_typeof(memory) = 'object'),
  greeted_at timestamptz,
  updated_at timestamptz not null default now()
);
alter table public.hrwala_roomi_memory enable row level security;
revoke all on public.hrwala_roomi_memory from public, anon, authenticated;
grant select, delete on public.hrwala_roomi_memory to authenticated;
grant all on public.hrwala_roomi_memory to service_role;
drop policy if exists "Users read own Roomi memory" on public.hrwala_roomi_memory;
create policy "Users read own Roomi memory" on public.hrwala_roomi_memory for select to authenticated using (user_id = auth.uid());
drop policy if exists "Users delete own Roomi memory" on public.hrwala_roomi_memory;
create policy "Users delete own Roomi memory" on public.hrwala_roomi_memory for delete to authenticated using (user_id = auth.uid());
