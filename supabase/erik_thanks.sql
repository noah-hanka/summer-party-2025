-- Run this once in the Supabase SQL editor to enable the "Thank Erik" counter.
-- One row per guest (unique on name) so we can track who hasn't thanked him yet.
-- No delete policy on purpose — once you thank Erik, you thank Erik.

create table if not exists erik_thanks (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  thanked_at timestamptz not null default now()
);

alter table erik_thanks enable row level security;

create policy "Anyone can read erik_thanks"
  on erik_thanks for select
  using (true);

create policy "Anyone can insert erik_thanks"
  on erik_thanks for insert
  with check (true);

alter publication supabase_realtime add table erik_thanks;
