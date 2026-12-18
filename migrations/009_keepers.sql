update studio_docs
set
  body = replace(body::text, '"skips": "4 of 11"', '"skips": "7 of 11"')::jsonb,
  updated_at = now()
where id = 'post:the-singer-in-my-band'
  and body::text like '%"skips": "4 of 11"%';

update studio_docs
set
  body = replace(body::text, '"skips": "5 of 16"', '"skips": "11 of 16"')::jsonb,
  updated_at = now()
where id = 'post:lost-weekend'
  and body::text like '%"skips": "5 of 16"%';

update studio_docs
set
  body = replace(
    body::text,
    'I only write a skip count when the piece is a whole album or EP, because that’s when leaving a song off means something.',
    'On a full album or EP I also write the keeper count, like 7 of 11 keepers, because that’s when leaving a song off means something.'
  )::jsonb,
  updated_at = now()
where body::text like '%I only write a skip count when the piece is a whole album or EP%';
