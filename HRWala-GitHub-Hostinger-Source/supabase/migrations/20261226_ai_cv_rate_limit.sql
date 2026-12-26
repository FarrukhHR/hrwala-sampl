begin;
create or replace function public.hrwala_claim_ai_request(request_key text, request_scope text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare request_count integer; request_limit integer;
begin
  if request_scope not in ('search', 'chat', 'cv') or length(request_key) <> 64 then return false; end if;
  request_limit := case when request_scope = 'cv' then 6 when request_scope = 'chat' then 20 else 40 end;
  insert into public.hrwala_ai_request_limits as limits(request_key, request_scope, window_start, requests)
  values(request_key, request_scope, date_trunc('hour', now()), 1)
  on conflict on constraint hrwala_ai_request_limits_pkey do update set requests = limits.requests + 1
  returning requests into request_count;
  delete from public.hrwala_ai_request_limits where window_start < now() - interval '2 days';
  return request_count <= request_limit;
end; $$;
revoke all on function public.hrwala_claim_ai_request(text,text) from public, anon, authenticated;
grant execute on function public.hrwala_claim_ai_request(text,text) to service_role;
notify pgrst, 'reload schema';
commit;
