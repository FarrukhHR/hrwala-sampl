create or replace function public.hrwala_decrement_job_vacancies ()
  returns trigger
  language plpgsql
  security definer
  set search_path = public
  as $$
declare
  current_vacancies integer;
begin
  select
    case when nullif (payload ->> 'vacancies', '') ~ '^[0-9]+$' then
      (payload ->> 'vacancies')::integer
    else
      1
    end
  into
    current_vacancies
  from
    public.hrwala_jobs
  where
    id = new.job_id
  for update;
  if not found then
    return new;
  end if;
  current_vacancies := greatest (current_vacancies - 1, 0);
  update
    public.hrwala_jobs
  set
    payload = jsonb_set(payload, '{vacancies}', to_jsonb (current_vacancies::text), true),
    status = case when current_vacancies = 0 then
      'Closed'
    else
      status
    end
  where
    id = new.job_id;
  return new;
end;
$$;

revoke all on function public.hrwala_decrement_job_vacancies () from public;

drop trigger if exists hrwala_job_application_decrement_vacancies on public.hrwala_job_applications;

create trigger hrwala_job_application_decrement_vacancies
  after insert on public.hrwala_job_applications for each row
  execute function public.hrwala_decrement_job_vacancies ();
