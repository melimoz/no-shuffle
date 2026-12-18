create table if not exists subscribers (
  email text primary key,
  created_at timestamptz not null default now()
);

create index if not exists subscribers_created_idx on subscribers (created_at desc);

update studio_docs
set
  body = replace(
    replace(
      replace(body::text, 'Her stacks', 'My mixes'),
      'my stack',
      'my playlist'
    ),
    'late-2000s stack',
    'late-2000s playlist'
  )::jsonb,
  updated_at = now()
where body::text like '%Her stacks%'
   or body::text like '%my stack%'
   or body::text like '%late-2000s stack%';

update studio_docs
set
  body = replace(replace(body::text, ' — ', ' - '), '—', ': ')::jsonb,
  updated_at = now()
where body::text like '%—%';
