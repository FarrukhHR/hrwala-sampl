-- Public jobs; application snapshots and CVs remain private to the applicant and job owner.
create table if not exists public.hrwala_jobs (
  id text primary key,
  employer_id uuid not null references auth.users (id),
  payload jsonb not null check (jsonb_typeof(payload) = 'object'),
  status text not null default 'Open' check (status in ('Open', 'Closed')),
  featured boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists hrwala_jobs_employer_idx on public.hrwala_jobs (employer_id);

alter table public.hrwala_jobs enable row level security;

revoke all on public.hrwala_jobs from anon, authenticated;

grant select on public.hrwala_jobs to anon, authenticated;

grant insert (id, employer_id, payload, status, created_at), update (payload, status) on
  public.hrwala_jobs to authenticated;

create policy "Published jobs are public" on public.hrwala_jobs
  for select
  using (status = 'Open'
    or employer_id = auth.uid ());

create policy "Employers publish own jobs" on public.hrwala_jobs
  for insert to authenticated
  with check (employer_id = auth.uid ());

create policy "Employers edit own jobs" on public.hrwala_jobs
  for update to authenticated
  using (employer_id = auth.uid ())
  with check (employer_id = auth.uid ());

create table if not exists public.hrwala_job_applications (
  id text primary key,
  job_id text not null references public.hrwala_jobs (id),
  candidate_id uuid not null references auth.users (id),
  kind text not null check (kind in ('profile', 'cv')),
  payload jsonb not null,
  cv_path text,
  status text not null default 'Applied' check (status in ('Applied', 'Viewed',
    'Shortlisted', 'Interviewed', 'Hired', 'Rejected')),
  created_at timestamptz not null default now(),
  unique (job_id, candidate_id),
  check ((kind = 'profile' and cv_path is null) or (kind = 'cv' and cv_path like
    candidate_id::text || '/%'))
);

create index if not exists hrwala_applications_job_idx on public.hrwala_job_applications (job_id);

alter table public.hrwala_job_applications enable row level security;

revoke all on public.hrwala_job_applications from anon, authenticated;

grant select on public.hrwala_job_applications to authenticated;

grant insert (id, job_id, candidate_id, kind, payload, cv_path), update (status) on
  public.hrwala_job_applications to authenticated;

create policy "Application participants read" on public.hrwala_job_applications
  for select to authenticated
  using (candidate_id = auth.uid ()
    or exists (
      select
        1
      from
        public.hrwala_jobs j
      where
        j.id = job_id
        and j.employer_id = auth.uid ()));

create policy "Candidates apply to open jobs" on public.hrwala_job_applications
  for insert to authenticated
  with check (candidate_id = auth.uid ()
  and exists (
    select
      1
    from
      public.hrwala_jobs j
    where
      j.id = job_id
      and j.status = 'Open'
      and j.employer_id <> auth.uid ()));

create policy "Job owner updates application status" on public.hrwala_job_applications
  for update to authenticated
  using (exists (
    select
      1
    from
      public.hrwala_jobs j
    where
      j.id = job_id
      and j.employer_id = auth.uid ()))
  with check (exists (
    select
      1
    from
      public.hrwala_jobs j
    where
      j.id = job_id
      and j.employer_id = auth.uid ()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('hrwala-application-cvs', 'hrwala-application-cvs', false, 4194304, array['application/pdf'])
on conflict (id)
  do nothing;

create policy "Candidates upload application CVs" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'hrwala-application-cvs'
  and (storage.foldername (name))[1] = auth.uid ()::text);

create policy "CV participants read" on storage.objects
  for select to authenticated
  using (bucket_id = 'hrwala-application-cvs'
    and ((storage.foldername (name))[1] = auth.uid ()::text
    or exists (
      select
        1
      from
        public.hrwala_job_applications a
        join public.hrwala_jobs j on j.id = a.job_id
      where
        a.cv_path = name
        and j.employer_id = auth.uid ())));

create policy "Candidates remove unattached CVs" on storage.objects
  for delete to authenticated
  using (bucket_id = 'hrwala-application-cvs'
    and (storage.foldername (name))[1] = auth.uid ()::text
    and not exists (
      select
        1
      from
        public.hrwala_job_applications a
      where
        a.cv_path = name));
