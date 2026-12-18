update studio_docs
set
  body = jsonb_set(
    jsonb_set(
      jsonb_set(
        body,
        '{dek}',
        to_jsonb('55 songs. Number one is Wet Leg, “Chaise Longue”, which was everywhere that summer and stayed sharp.'::text)
      ),
      '{pull}',
      to_jsonb('Chaise Longue first. Then the rest of what I played.'::text)
    ),
    '{paragraphs}',
    jsonb_build_array(
      'Wet Leg, “Chaise Longue” is number one. Fake Fruit is next, then Mannequin Pussy, Japanese Breakfast, and Crumb. The rest of the top ten: Faye Webster, Julien Baker, TORRES, Pom Poko, Bachelor, Jay Som, Palehound. The Marías are down at twenty-two.',
      '55 tracks, my order. Number 55 is Dijon, “Many Times”.'
    )
  ),
  updated_at = now()
where id = 'listicle:best-of-2021'
  and (
    coalesce(body->>'dek', '') like '%stays quiet%'
    or coalesce(body->>'dek', '') like '%The Marías, “Hush”%'
    or coalesce(body->>'pull', '') like '%starts quiet%'
    or coalesce(body->'paragraphs'->>0, '') like '%Fake Fruit is next, then Japanese Breakfast%'
    or coalesce(body->'paragraphs'->>0, '') like '%“Hush” is number one%'
  );
