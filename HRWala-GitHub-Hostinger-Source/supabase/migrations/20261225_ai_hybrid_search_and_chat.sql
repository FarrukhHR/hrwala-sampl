begin;

create extension if not exists vector with schema extensions;

alter table public.hrwala_jobs
  add column if not exists fts tsvector generated always as (
    pg_catalog.setweight(
      pg_catalog.to_tsvector('english', coalesce(payload ->> 'jobTitle', '')),
      'A'
    ) ||
    pg_catalog.setweight(
      pg_catalog.to_tsvector(
        'english',
        coalesce(payload ->> 'skills', '') || ' ' ||
        coalesce(payload ->> 'technicalSkills', '') || ' ' ||
        coalesce(payload ->> 'companyName', '') || ' ' ||
        coalesce(payload ->> 'industry', '')
      ),
      'B'
    ) ||
    pg_catalog.setweight(
      pg_catalog.to_tsvector(
        'english',
        coalesce(payload ->> 'location', '') || ' ' ||
        coalesce(payload ->> 'country', '') || ' ' ||
        coalesce(payload ->> 'workMode', '') || ' ' ||
        coalesce(payload ->> 'jobType', '') || ' ' ||
        coalesce(payload ->> 'jobLevel', '') || ' ' ||
        coalesce(payload ->> 'education', '') || ' ' ||
        coalesce(payload ->> 'certification', '')
      ),
      'C'
    ) ||
    pg_catalog.setweight(
      pg_catalog.to_tsvector(
        'english',
        pg_catalog.regexp_replace(coalesce(payload ->> 'roleSpecs', ''), '<[^>]+>', ' ', 'g') || ' ' ||
        coalesce(payload ->> 'benefits', '')
      ),
      'D'
    )
  ) stored,
  add column if not exists embedding extensions.vector(1536);

create index if not exists hrwala_jobs_fts_idx
  on public.hrwala_jobs
  using gin (fts);

create or replace function public.hybrid_search_jobs (
  query_text text default '',
  query_embedding extensions.vector(1536) default null,
  filter_city text default null,
  filter_work_mode text default null,
  filter_min_experience_years integer default null,
  filter_min_salary_pkr integer default null,
  match_count integer default 10,
  full_text_weight double precision default 1.0,
  semantic_weight double precision default 1.0,
  rrf_k integer default 50
)
returns table (
  id text,
  employer_id uuid,
  payload jsonb,
  status text,
  featured boolean,
  created_at timestamptz,
  rrf_score double precision
)
language sql
stable
security invoker
set search_path = ''
as $$
  with params as (
    select
      nullif(pg_catalog.btrim(coalesce(query_text, '')), '') as q_text,
      nullif(pg_catalog.btrim(coalesce(filter_city, '')), '') as f_city,
      nullif(pg_catalog.btrim(coalesce(filter_work_mode, '')), '') as f_mode,
      least(greatest(coalesce(match_count, 10), 1), 50) as lim,
      greatest(coalesce(full_text_weight, 1.0), 0.0) as ft_w,
      greatest(coalesce(semantic_weight, 1.0), 0.0) as sem_w,
      greatest(coalesce(rrf_k, 50), 1) as k
  ),
  filtered as (
    select
      j.id,
      j.employer_id,
      j.payload,
      j.status,
      j.featured,
      j.created_at,
      j.fts,
      j.embedding
    from public.hrwala_jobs j
    cross join params p
    where j.status = 'Open'
      and (
        p.f_city is null
        or coalesce(j.payload ->> 'location', '') ilike '%' || p.f_city || '%'
      )
      -- FIX 1: 'On-site' / 'onsite' / 'on site' sab match honge
      and (
        p.f_mode is null
        or pg_catalog.regexp_replace(
          pg_catalog.lower(
            coalesce(
              nullif(pg_catalog.btrim(j.payload ->> 'workMode'), ''),
              case
                when coalesce(j.payload ->> 'jobType', '') ~* 'remote'
                  or pg_catalog.lower(coalesce(j.payload ->> 'location', '')) = 'remote'
                  then 'Remote'
                when coalesce(j.payload ->> 'jobType', '') ~* 'hybrid'
                  then 'Hybrid'
                else 'On-site'
              end
            )
          ),
          '[[:space:]-]+',
          '',
          'g'
        ) = pg_catalog.regexp_replace(pg_catalog.lower(p.f_mode), '[[:space:]-]+', '', 'g')
      )
      -- FIX 2: 1-2 digits only (integer overflow aur phone/year noise se safe)
      and (
        filter_min_experience_years is null
        or coalesce(
          (
            select max(m[1]::integer)
            from pg_catalog.regexp_matches(
              coalesce(j.payload ->> 'experienceYears', ''),
              '(?<!\d)(\d{1,2})(?!\d)',
              'g'
            ) as m
          ),
          0
        ) >= filter_min_experience_years
      )
      -- FIX 3: k / lac / lakh / m multipliers + $, €, £, INR detection
      and (
        filter_min_salary_pkr is null
        or (
          pg_catalog.upper(
            coalesce(
              nullif(pg_catalog.btrim(j.payload ->> 'salaryCurrency'), ''),
              case
                when coalesce(j.payload ->> 'salaryRange', '') ~* '\m(USD|EUR|GBP|AED|SAR|CAD|AUD|INR)\M|[\$€£]'
                  then 'NON_PKR'
                else 'PKR'
              end
            )
          ) = 'PKR'
          and coalesce(
            (
              select max(
                pg_catalog.replace(m[1], ',', '')::numeric *
                case
                  when m[2] ~* '^k$' then 1000
                  when m[2] ~* '^l(ac|akh)s?$' then 100000
                  when m[2] ~* '^(m|million)$' then 1000000
                  else 1
                end
              )
              from pg_catalog.regexp_matches(
                coalesce(j.payload ->> 'salaryRange', ''),
                '([0-9][0-9,]*(?:\.[0-9]+)?)(?:\s*(k|lacs?|lakhs?|million|m)(?![a-z]))?',
                'gi'
              ) as m
            ),
            0
          ) >= filter_min_salary_pkr
        )
      )
  ),
  full_text as (
    select
      f.id,
      row_number() over (
        order by
          pg_catalog.ts_rank_cd(f.fts, pg_catalog.websearch_to_tsquery('english', p.q_text)) desc,
          f.featured desc,
          f.created_at desc
      ) as rank_ix
    from filtered f
    cross join params p
    where p.q_text is not null
      and f.fts @@ pg_catalog.websearch_to_tsquery('english', p.q_text)
    limit (select lim * 2 from params)
  ),
  -- FIX 4: explicit order by for deterministic ordering + HNSW friendliness
  semantic as (
    select
      f.id,
      row_number() over (
        order by f.embedding operator(extensions.<=>) query_embedding asc
      ) as rank_ix
    from filtered f
    where query_embedding is not null
      and f.embedding is not null
    order by f.embedding operator(extensions.<=>) query_embedding asc
    limit (select lim * 2 from params)
  ),
  combined as (
    select
      coalesce(ft.id, sem.id) as id,
      coalesce(1.0 / ((select k from params) + ft.rank_ix), 0.0) * (select ft_w from params)
        + coalesce(1.0 / ((select k from params) + sem.rank_ix), 0.0) * (select sem_w from params)
        as rrf_score
    from full_text ft
    full outer join semantic sem on sem.id = ft.id
  )
  select
    f.id,
    f.employer_id,
    f.payload,
    f.status,
    f.featured,
    f.created_at,
    c.rrf_score
  from combined c
  join filtered f on f.id = c.id
  order by c.rrf_score desc, f.featured desc, f.created_at desc
  limit (select lim from params);
$$;

revoke all on function public.hybrid_search_jobs (
  text,
  extensions.vector(1536),
  text,
  text,
  integer,
  integer,
  integer,
  double precision,
  double precision,
  integer
) from public;

grant execute on function public.hybrid_search_jobs (
  text,
  extensions.vector(1536),
  text,
  text,
  integer,
  integer,
  integer,
  double precision,
  double precision,
  integer
) to anon, authenticated, service_role;

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null check (char_length(content) > 0 and char_length(content) <= 8000),
  created_at timestamptz not null default now()
);

create index if not exists chat_messages_user_created_idx
  on public.chat_messages (user_id, created_at desc);

alter table public.chat_messages enable row level security;

revoke all on public.chat_messages from public, anon, authenticated;
grant select, insert (user_id, role, content), delete on public.chat_messages to authenticated;
grant all on public.chat_messages to service_role;

drop policy if exists "Users select own chat messages" on public.chat_messages;
create policy "Users select own chat messages" on public.chat_messages
  for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Users insert own chat messages" on public.chat_messages;
create policy "Users insert own chat messages" on public.chat_messages
  for insert to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists "Users delete own chat messages" on public.chat_messages;
create policy "Users delete own chat messages" on public.chat_messages
  for delete to authenticated
  using (user_id = (select auth.uid()));

notify pgrst, 'reload schema';

commit;