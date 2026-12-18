# No Shuffle style guide

No Shuffle is Melissa Shain's indie music zine. Write and design it as her desk, not a template.

## Author

- The author is **Melissa Shain**.
- Never write Kathy Colkitt.
- Never write Melissa Coleman.

## Voice

- Plain, dry, specific indie music-blog prose.
- Never alter the original 2009-2011 WordPress archive posts.

## Words to keep out

- Zero em dashes (`—`) in site copy, titles, or UI. Use a hyphen, comma, period, or parentheses.
- Never use the word "stack" or "stacks". Say "My mixes" or "Playlists".

## Reviews

- Full album and EP review titles use `REVIEW: Artist - Album Name` with a plain hyphen.
- Album and EP cards show `X OF Y KEEPERS`.
- Album and EP detail pages show `PLAYLIST VERDICT: X OF Y KEEPERS`.
- Song reviews and Live reviews never get a keeper line.

## Design

Stay inside the cool Emerald Press palette. No reds, corals, oranges, rust, or purples.

- Paper `#f7f9f8`, ink `#0f1412`, forest `#0c1a16`, moss `#059669`, moss deep `#047857`, mint `#34d399`.
- The masthead and footer use the same dark forest ink. **SHUFFLE** is moss `#059669` in both, not a brighter mint.
- The homepage Best Of lead card is deep teal `#136f68`.
- Fonts: Newsreader for prose, Instrument Sans for interface text, Anton for the wordmark, IBM Plex Mono for labels.

## Deployment

Next.js 15 and Postgres.

- `DATABASE_URL` is the database connection.
- `DATABASE_URL_UNPOOLED` is optional. Migrations use it when `DATABASE_URL` goes through a transaction pooler.
- `STUDIO_PASSWORD` locks `/studio`.
- `npm run build` runs `next build && node scripts/migrate.mjs`.
