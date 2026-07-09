-- Run this once in the Supabase SQL editor to enable the sticky note pin board.
-- Mirrors the trust model of the existing `responses` table: no auth, anyone
-- with the anon key can read/write/delete (deletion is restricted client-side
-- to the note's own author).

create table if not exists sticky_notes (
  id uuid primary key default gen_random_uuid(),
  author text not null,
  text text not null,
  color text not null default '#FFE066',
  rotation real not null default 0,
  created_at timestamptz not null default now()
);

alter table sticky_notes enable row level security;

create policy "Anyone can read sticky notes"
  on sticky_notes for select
  using (true);

create policy "Anyone can insert sticky notes"
  on sticky_notes for insert
  with check (true);

create policy "Anyone can delete sticky notes"
  on sticky_notes for delete
  using (true);

alter publication supabase_realtime add table sticky_notes;
