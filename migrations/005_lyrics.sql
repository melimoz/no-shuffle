create table if not exists lyrics (
  id text primary key,
  lyric text not null,
  artist text not null,
  song text not null,
  year text not null default '',
  listen_url text not null default '',
  pinned boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists lyrics_rotation_idx on lyrics (active, created_at);
