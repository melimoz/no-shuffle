update studio_docs
set
  body = jsonb_set(
    case
      when jsonb_typeof(body->'paragraphs') = 'array' then jsonb_set(
        body,
        '{paragraphs}',
        (
          select coalesce(jsonb_agg(to_jsonb(replace(item, 'CRANK IT', 'PLAYLISTED')) order by ord), '[]'::jsonb)
          from jsonb_array_elements_text(body->'paragraphs') with ordinality as paragraph(item, ord)
        )
      )
      else body
    end,
    '{verdict}',
    to_jsonb('PLAYLISTED'::text)
  ),
  updated_at = now()
where body->>'verdict' = 'CRANK IT';
