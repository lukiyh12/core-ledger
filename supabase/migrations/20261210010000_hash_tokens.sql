-- Store only SHA-256 hashes of brain tokens. A leaked database does not leak working links.
truncate public.brains cascade;
alter table public.brains drop column read_token, drop column write_token;
alter table public.brains add column read_hash text not null unique, add column write_hash text not null unique;
