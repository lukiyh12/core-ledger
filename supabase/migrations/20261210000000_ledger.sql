-- OneBrain: one memory for every AI you use.
-- A brain has two secret tokens: read (for any AI to load context) and write (to save facts / settle conflicts).
create table if not exists public.brains (
  id uuid primary key default gen_random_uuid(),
  read_token text not null unique,
  write_token text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.facts (
  id uuid primary key default gen_random_uuid(),
  brain_id uuid not null references public.brains(id) on delete cascade,
  area text not null,
  key text not null,
  value text not null,
  due date,
  source text not null default 'unknown',
  status text not null default 'confirmed' check (status in ('confirmed', 'needs_review')),
  updated_at timestamptz not null default now(),
  unique (brain_id, area, key)
);

create table if not exists public.conflicts (
  id uuid primary key default gen_random_uuid(),
  brain_id uuid not null references public.brains(id) on delete cascade,
  fact_id uuid not null references public.facts(id) on delete cascade,
  old_value text not null,
  old_source text,
  new_value text not null,
  new_source text not null,
  new_due date,
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists facts_brain_idx on public.facts (brain_id, area);
create index if not exists conflicts_brain_idx on public.conflicts (brain_id) where not resolved;

-- Only the Edge Function (service role) touches these tables. No direct public access.
alter table public.brains enable row level security;
alter table public.facts enable row level security;
alter table public.conflicts enable row level security;
