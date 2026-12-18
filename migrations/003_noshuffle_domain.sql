update studio_docs
set body = jsonb_set(
  body,
  '{paragraphs}',
  (
    select jsonb_agg(
      case
        when paragraph like '%no custom domain yet%'
        then to_jsonb('This is noshuffle.net. Start with today’s song, read the Dance With Me piece, or take the poll. I wrote a whole thing about ranking a year while it’s still happening, under Essays.'::text)
        else to_jsonb(paragraph)
      end
      order by ord
    )
    from jsonb_array_elements_text(body -> 'paragraphs') with ordinality as item(paragraph, ord)
  )
),
updated_at = now()
where id = 'about'
  and jsonb_typeof(body -> 'paragraphs') = 'array'
  and body::text like '%no custom domain yet%';
