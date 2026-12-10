-- Optional longer detail for a fact (value stays the one-line summary).
alter table public.facts add column if not exists note text;
alter table public.conflicts add column if not exists new_note text;
