-- Company names and logos are public branding displayed on public job cards.
grant select on public.hrwala_employer_logo_cards to anon;

drop policy if exists "Public company logos" on public.hrwala_employer_logo_cards;

create policy "Public company logos" on public.hrwala_employer_logo_cards
  for select to anon
  using (true);

grant select on public.hrwala_employer_logos to anon;
