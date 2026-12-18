create table if not exists site_media (
  id text primary key,
  content_type text not null,
  bytes bytea not null,
  updated_at timestamptz not null default now()
);
