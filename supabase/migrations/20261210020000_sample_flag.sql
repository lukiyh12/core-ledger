-- Mark demo facts so a real first save can clear them.
alter table public.facts add column if not exists sample boolean not null default false;
