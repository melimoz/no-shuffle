create table if not exists votes (
  poll_id text not null,
  option_id text not null,
  voter_hash text not null,
  updated_at timestamptz not null default now(),
  primary key (poll_id, voter_hash)
);

create index if not exists votes_poll_option_idx on votes (poll_id, option_id);
