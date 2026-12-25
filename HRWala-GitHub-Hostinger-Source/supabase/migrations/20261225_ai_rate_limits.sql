begin;
create table if not exists public.hrwala_ai_request_limits (
  request_key text not null,
  request_scope text not null,
  window_start timestamptz not null,
  requests integer not null default 1,
  primary key(request_key, request_scope, window_start)
);
alter table public.hrwala_ai_request_limits enable row level security;
revoke all on public.hrwala_ai_request_limits from public, anon, authenticated;
create or replace function public.hrwala_claim_ai_request(request_key text, request_scope text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare request_count integer; request_limit integer;
begin
  if request_scope not in ('search', 'chat') or length(request_key) <> 64 then return false; end if;
  request_limit := case when request_scope = 'chat' then 20 else 40 end;
  insert into public.hrwala_ai_request_limits as limits(request_key, request_scope, window_start, requests)
  values(request_key, request_scope, date_trunc('hour', now()), 1)
  on conflict on constraint hrwala_ai_request_limits_pkey do update set requests = limits.requests + 1
  returning requests into request_count;
  delete from public.hrwala_ai_request_limits where window_start < now() - interval '2 days';
  return request_count <= request_limit;
end; $$;
revoke all on function public.hrwala_claim_ai_request(text,text) from public, anon, authenticated;
grant execute on function public.hrwala_claim_ai_request(text,text) to service_role;
-- Clients can read/delete their history through existing RLS; only the chatbot writes it.
revoke insert on public.chat_messages from authenticated;
revoke insert(user_id,role,content) on public.chat_messages from authenticated;
notify pgrst, 'reload schema';
commit;
