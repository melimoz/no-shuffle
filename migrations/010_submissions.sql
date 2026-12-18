create table if not exists nominations (
  id text primary key,
  playlist text not null,
  artist text not null,
  title text not null,
  spotify_url text,
  submitter text not null,
  note text not null,
  added boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists nomination_cosigns (
  nomination_id text not null references nominations (id) on delete cascade,
  voter_hash text not null,
  created_at timestamptz not null default now(),
  primary key (nomination_id, voter_hash)
);

create index if not exists nomination_cosigns_nomination_idx on nomination_cosigns (nomination_id);

create table if not exists guest_mixes (
  id text primary key,
  title text not null,
  spotify_url text not null,
  spotify_id text not null,
  submitter text not null,
  pitch text not null,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  constraint guest_mixes_status_check check (status in ('pending', 'approved'))
);

create index if not exists guest_mixes_status_idx on guest_mixes (status, created_at desc);

update studio_docs
set body = replace(body::text, 'the poll is open. Bring the song.', 'nominate it. Bring the song.')::jsonb,
    updated_at = now()
where body::text like '%the poll is open. Bring the song.%';

update studio_docs
set body = replace(
  body::text,
  'and a poll where you can try to unseat number one before the year closes.',
  'and you can nominate the song you think should be number one before the year closes.'
)::jsonb,
    updated_at = now()
where body::text like '%and a poll where you can try to unseat number one before the year closes.%';

update studio_docs
set body = replace(body::text, 'the argument the poll is having', 'the argument those two lists are having')::jsonb,
    updated_at = now()
where body::text like '%the argument the poll is having%';

update studio_docs
set body = replace(body::text, 'or take the poll.', 'or nominate a song.')::jsonb,
    updated_at = now()
where body::text like '%or take the poll.%';
