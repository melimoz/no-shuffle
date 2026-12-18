# Words and Guitar

Melissa’s 2026 revival of The Shizz w/ MMbizz: a music zine for Song of the Day, reviews, playlists, and polls.

Indie, alt, and classic rock. Sharp, funny, zero pretension. The pages are a black-and-white newsprint layout with acid green, electric blue, and highlighter yellow.

## Run it

```bash
npm install
npm run dev
```

Poll votes are stored in Postgres when `DATABASE_URL` is set (that’s what the published app uses). On this machine, without that variable, the same code uses a local PGlite database in `.pglite/` so votes survive reloads during development.

```bash
npm run build
npm start
```

## What’s in the issue

- Song of the Day, rotating daily, with Spotify and Apple Music players and a week of recent picks
- Reviews, opinion, throwbacks, essays, and ranked listicles
- Melissa’s Spotify playlists, Indie Remix and Turn Up, plus a box to paste your own link
- Polls with one vote per browser, stored in the database
