create table if not exists studio_docs (
  id text primary key,
  kind text not null,
  slug text not null,
  body jsonb not null,
  seeded boolean not null default true,
  updated_at timestamptz not null default now()
);

create table if not exists studio_meta (
  name text primary key,
  value text not null
);
