# No Shuffle

Melissa Shain’s indie music zine (`noshuffle.net`): Song of the Day, album and track reviews, Best Of lists, playlists, videos, reader submissions, and the archive from The Shizz w/ MMbizz.

Built in the cool Emerald Press palette (`#f7f9f8` paper, `#0f1412` ink, `#0c1a16` forest, `#059669` moss, `#136f68` deep teal) with Newsreader, Instrument Sans, Anton, and IBM Plex Mono.

## Run it

```bash
npm install
npm run dev
```

Studio edits, revision history, comments, reader submissions, and subscribers are stored in Postgres when `DATABASE_URL` is set (what the live deployment uses). Locally without `DATABASE_URL`, the app uses an embedded PGlite database in `.pglite/`.

```bash
npm run build
npm start
```

## What’s inside

- **On Rotation (Song of the Day):** rotating daily tracks with Spotify / Apple Music player toggle, Bandcamp links, and recent picks
- **Reviews & Essays:** album, EP, song, and live show reviews with playlist keeper verdicts
- **Best Of & Playlists:** ranked year lists (2018-2026), Melissa’s mixes, and reader-submitted mixes
- **Submit & Comments:** reader song nominations with cosigns, guest mix pitches, and threaded comments
- **Studio (`/studio`):** password-protected CMS (`STUDIO_PASSWORD`) with rich-text formatting, Draft/Published status, automatic Spotify artwork & Apple Music matching, and version history
