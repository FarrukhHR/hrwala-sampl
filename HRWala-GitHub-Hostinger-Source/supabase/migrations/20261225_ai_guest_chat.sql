begin;
create table if not exists public.hrwala_ai_guest_chat_limits (
  key_hash text primary key check(length(key_hash)=64),
  messages_used integer not null default 0 check(messages_used between 0 and 4),
  created_at timestamptz not null default now()
);
alter table public.hrwala_ai_guest_chat_limits enable row level security;
revoke all on public.hrwala_ai_guest_chat_limits from public, anon, authenticated;
create or replace function public.hrwala_claim_ai_guest_chat(guest_key text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare used integer;
begin
  if length(guest_key) <> 64 then raise exception 'Invalid guest key'; end if;
  insert into public.hrwala_ai_guest_chat_limits as budgets(key_hash,messages_used)
  values(guest_key,1)
  on conflict(key_hash) do update set messages_used=budgets.messages_used+1
  where budgets.messages_used<4
  returning messages_used into used;
  if used is null then return jsonb_build_object('allowed',false,'used',4,'remaining',0); end if;
  return jsonb_build_object('allowed',true,'used',used,'remaining',4-used);
end; $$;
create or replace function public.hrwala_release_ai_guest_chat(guest_key text)
returns void language sql security definer set search_path = '' as $$
  update public.hrwala_ai_guest_chat_limits set messages_used=greatest(messages_used-1,0) where key_hash=guest_key;
$$;
revoke all on function public.hrwala_claim_ai_guest_chat(text) from public,anon,authenticated;
revoke all on function public.hrwala_release_ai_guest_chat(text) from public,anon,authenticated;
grant execute on function public.hrwala_claim_ai_guest_chat(text) to service_role;
grant execute on function public.hrwala_release_ai_guest_chat(text) to service_role;
notify pgrst,'reload schema';
commit;
