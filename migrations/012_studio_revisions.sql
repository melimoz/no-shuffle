create table if not exists studio_revisions (
  id bigserial primary key,
  doc_id text not null,
  kind text not null,
  slug text not null,
  body jsonb not null,
  saved_at timestamptz not null default now()
);

create index if not exists studio_revisions_doc_saved_idx
  on studio_revisions (doc_id, saved_at desc, id desc);
