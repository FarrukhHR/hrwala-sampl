begin;
-- Admin roster allowed to read and reply to all support threads and view all feedback.
create table if not exists public.hrwala_support_admins (
  email text primary key,
  created_at timestamptz not null default now()
);
alter table public.hrwala_support_admins enable row level security;
revoke all on public.hrwala_support_admins from public, anon, authenticated;
insert into public.hrwala_support_admins (email)
  values ('hello@hrwala.net')
on conflict (email)
  do nothing;
create or replace function public.is_hrwala_support_admin ()
  returns boolean
  language sql
  stable
  security definer
  set search_path = ''
  as $$
  select
    exists (
      select
        1
      from
        public.hrwala_support_admins
      where
        lower(email) = lower(coalesce(auth.jwt () ->> 'email', '')));
$$;
revoke all on function public.is_hrwala_support_admin () from public, anon;
grant execute on function public.is_hrwala_support_admin () to authenticated;
-- Async support conversation tickets for Employees & Employers.
create table if not exists public.hrwala_support_tickets (
  id uuid primary key default gen_random_uuid (),
  user_id uuid not null references auth.users (id) on delete cascade,
  portal_role text not null check (portal_role in ('candidate', 'employer')),
  user_name text not null default '',
  user_email text not null,
  category text not null default 'General Support',
  subject text not null check (char_length(trim(subject)) between 1 and 240),
  status text not null default 'open' check (status in ('open', 'replied',
    'closed')),
  last_sender text not null default 'user' check (last_sender in ('user', 'admin')),
  last_message_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists hrwala_support_tickets_user_idx on public.hrwala_support_tickets
  (user_id, last_message_at desc);
create index if not exists hrwala_support_tickets_status_idx on public.hrwala_support_tickets
  (status, last_message_at desc);
alter table public.hrwala_support_tickets enable row level security;
revoke all on public.hrwala_support_tickets from public, anon, authenticated;
grant select, insert, update on public.hrwala_support_tickets to authenticated;
drop policy if exists "Users read own support tickets" on public.hrwala_support_tickets;
create policy "Users read own support tickets" on public.hrwala_support_tickets
  for select to authenticated
  using (user_id = auth.uid ()
    or public.is_hrwala_support_admin ());
drop policy if exists "Users create own support tickets" on public.hrwala_support_tickets;
create policy "Users create own support tickets" on public.hrwala_support_tickets
  for insert to authenticated
  with check (user_id = auth.uid ()
  and status = 'open'
  and last_sender = 'user');
drop policy if exists "Admins update support tickets" on public.hrwala_support_tickets;
create policy "Admins update support tickets" on public.hrwala_support_tickets
  for update to authenticated
  using (public.is_hrwala_support_admin ())
  with check (public.is_hrwala_support_admin ());
-- Individual messages inside each support ticket.
create table if not exists public.hrwala_support_messages (
  id uuid primary key default gen_random_uuid (),
  ticket_id uuid not null references public.hrwala_support_tickets (id) on delete cascade,
  sender_type text not null check (sender_type in ('user', 'admin')),
  sender_id uuid not null references auth.users (id) on delete cascade,
  sender_name text not null default '',
  body text not null check (char_length(trim(body)) between 1 and 5000),
  created_at timestamptz not null default now()
);
create index if not exists hrwala_support_messages_ticket_idx on public.hrwala_support_messages
  (ticket_id, created_at asc);
alter table public.hrwala_support_messages enable row level security;
revoke all on public.hrwala_support_messages from public, anon, authenticated;
grant select, insert on public.hrwala_support_messages to authenticated;
drop policy if exists "Participants and admins read support messages" on public.hrwala_support_messages;
create policy "Participants and admins read support messages" on public.hrwala_support_messages
  for select to authenticated
  using (public.is_hrwala_support_admin ()
    or exists (
      select
        1
      from
        public.hrwala_support_tickets t
      where
        t.id = ticket_id
        and t.user_id = auth.uid ()));
drop policy if exists "Users post replies to own support tickets" on public.hrwala_support_messages;
create policy "Users post replies to own support tickets" on public.hrwala_support_messages
  for insert to authenticated
  with check (sender_type = 'user'
  and sender_id = auth.uid ()
  and exists (
    select
      1
    from
      public.hrwala_support_tickets t
    where
      t.id = ticket_id
      and t.user_id = auth.uid ()));
drop policy if exists "Admins post replies to support tickets" on public.hrwala_support_messages;
create policy "Admins post replies to support tickets" on public.hrwala_support_messages
  for insert to authenticated
  with check (sender_type = 'admin'
  and sender_id = auth.uid ()
  and public.is_hrwala_support_admin ());
-- Automatically keep parent ticket timestamps, last_sender, and status in sync on new messages.
create or replace function public.hrwala_sync_support_ticket_on_message ()
  returns trigger
  language plpgsql
  security definer
  set search_path = ''
  as $$
begin
  update
    public.hrwala_support_tickets
  set
    last_sender = new.sender_type,
    last_message_at = new.created_at,
    updated_at = new.created_at,
    status = case when new.sender_type = 'admin' then
      'replied'
    else
      'open'
    end
  where
    id = new.ticket_id;
  return new;
end;
$$;
revoke all on function public.hrwala_sync_support_ticket_on_message () from public, anon, authenticated;
drop trigger if exists hrwala_sync_support_ticket_on_message on public.hrwala_support_messages;
create trigger hrwala_sync_support_ticket_on_message
  after insert on public.hrwala_support_messages for each row
  execute function public.hrwala_sync_support_ticket_on_message ();
-- One-way Feedback & Suggestions submitted by Employees & Employers.
create table if not exists public.hrwala_feedback (
  id uuid primary key default gen_random_uuid (),
  user_id uuid not null references auth.users (id) on delete cascade,
  portal_role text not null check (portal_role in ('candidate', 'employer')),
  user_name text not null default '',
  user_email text not null,
  service_topic text not null default 'HRwala Platform',
  message text not null check (char_length(trim(message)) between 1 and 5000),
  created_at timestamptz not null default now()
);
create index if not exists hrwala_feedback_user_idx on public.hrwala_feedback (user_id, created_at desc);
create index if not exists hrwala_feedback_created_idx on public.hrwala_feedback (created_at desc);
alter table public.hrwala_feedback enable row level security;
revoke all on public.hrwala_feedback from public, anon, authenticated;
grant select, insert on public.hrwala_feedback to authenticated;
drop policy if exists "Users read own feedback and admins read all" on public.hrwala_feedback;
create policy "Users read own feedback and admins read all" on public.hrwala_feedback
  for select to authenticated
  using (user_id = auth.uid ()
    or public.is_hrwala_support_admin ());
drop policy if exists "Users submit own feedback" on public.hrwala_feedback;
create policy "Users submit own feedback" on public.hrwala_feedback
  for insert to authenticated
  with check (user_id = auth.uid ());
-- Enable Realtime updates where available.
do $$
begin
  alter publication supabase_realtime
    add table public.hrwala_support_tickets;
exception
  when duplicate_object then
    null;
  when undefined_object then
    null;
end
$$;
do $$
begin
  alter publication supabase_realtime
    add table public.hrwala_support_messages;
exception
  when duplicate_object then
    null;
  when undefined_object then
    null;
end
$$;
notify pgrst,
'reload schema';
commit;
