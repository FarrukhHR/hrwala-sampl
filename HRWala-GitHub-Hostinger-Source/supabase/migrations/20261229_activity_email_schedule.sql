-- Requires the activity-email worker and the matching activity_email_cron_token in Vault.
create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;
create or replace function hrwala_private.dispatch_activity_emails() returns bigint
language plpgsql security definer set search_path='' as $$
declare token text; request_id bigint;
begin
 select decrypted_secret into token from vault.decrypted_secrets where name='activity_email_cron_token' limit 1;
 if token is null then return null; end if;
 select net.http_post(
 url:='https://tuoefnaaroqhguyuwson.supabase.co/functions/v1/activity-email-delivery',
 headers:=jsonb_build_object('Content-Type','application/json','x-activity-secret',token),
 body:='{}'::jsonb,timeout_milliseconds:=120000) into request_id;
 return request_id;
end $$;
revoke all on function hrwala_private.dispatch_activity_emails() from public,anon,authenticated;
select cron.schedule('hrwala-activity-emails','* * * * *','select hrwala_private.dispatch_activity_emails();');
