create table if not exists comments (
  id text primary key,
  target text not null,
  name text not null,
  body text not null,
  verdict text,
  label text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists comments_target_idx on comments (target, created_at desc);
create index if not exists comments_recent_idx on comments (created_at desc);
