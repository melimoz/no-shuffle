import "server-only";
import { PHOTOS } from "./artwork";
import { LISTICLES, type CatalogPiece } from "./catalog";
import {
  POSTS,
  presentSong,
  rotationSong,
  seedSongs,
  type Category,
  type Post,
  type Song,
  type Verdict,
} from "./content";
import { legacyVerdictProse, ratingFrom } from "./verdicts";
import { mediaLinks, type Media } from "./embeds";
import { isoFromDayNumber, pacificDayNumber } from "./format";
import { listDocs, type StudioRow } from "./studio-store";

export type PostEdit = {
  title: string;
  dek: string;
  date: string;
  artist: string;
  work: string;
  tags: string[];
  verdict: Verdict;
  skips: string;
  sideTags: string[];
  paragraphs: string[];
  quote: string;
  category: Category;
  spotifyUrl: string;
};

export type SongEdit = {
  title: string;
  artist: string;
  year: "2025" | "2026";
  list: string;
  tags: string[];
  commentary: [string, string];
  spotifyUrl: string;
  spotifyId: string;
  kind: "track" | "album";
  youtubeId: string;
  pinDate: string;
};

export type ListicleEdit = { title: string; dek: string; pull: string; paragraphs: string[] };
export type AboutEdit = { description: string; pull: string; paragraphs: string[] };
export type PinnedEdit = { src: string; alt: string; note: string; credit: string; creditUrl: string };

const ABOUT_SEED: AboutEdit = {
  description:
    "Melissa Shain on No Shuffle. The Best Of lists are the current rotation. Last.fm is the long archive, scrobbling since April 22, 2010.",
  pull: "If I restart it, it counts. If I only think it would look good on a list, it doesn’t.",
  paragraphs: [
    "Hey, it’s Melissa Shain. From 2009 to 2013 I kept a music blog called The Shizz w/ MMbizz. Song of the day, reviews, year-end lists, the occasional essay, and a poll if I wanted to be told I was wrong. The old posts are in the archive, dates and all. Some of them say “roflkopter.” I am leaving that alone.",
    "No Shuffle is me doing it again in 2026. I pick the order. I don’t want the player skipping ahead of the song I put first. I like making the page look like a thing you could leave on a table, but the writing still has to say whether the song is any good. Did I miss your favorite? I probably did. Sorry!",
    "What I’m actually playing: Best of 2026 so far opens with Grace Ives, “Dance With Me.” 2025 opens with Wednesday, “Wound Up Here (By Holdin On).” 2024 opens with Charli xcx, “Sympathy is a knife.” Also in heavy rotation: Geese, Ratboys, Courtney Barnett, Aldous Harding, This Is Lorelei, Waxahatchee, Japanese Breakfast, Wet Leg. That’s what I’ve actually been playing, a playlist with opinions attached.",
    "Last.fm is the other paper trail, and it has a hole in the middle. I’ve been scrobbling as mmbizz since April 22, 2010: 115,455 plays across 5,120 artists. Then I lapsed for years, and I still forget to hit scrobble. The all-time chart is piled with the original blog era. Tegan and Sara’s 6,032 lives there, with Fiona Apple and Death Cab for Cutie just behind, because those were the years the logger was awake. Guster is in that top ten too. I still love those records. They are just not what 2026 sounds like over here.",
    "This is noshuffle.net. Start with today’s song, read the Dance With Me piece, or take the poll. I wrote a whole thing about ranking a year while it’s still happening, under Essays.",
  ],
};

const PINNED_NOTE = "Sleater-Kinney at Yo Yo a Go Go. I taped this one up because you can see the guitars working, and nobody in the room looks bored.";

export function pinnedSeed(): PinnedEdit {
  const photo = PHOTOS.home;
  return {
    src: photo.src,
    alt: photo.alt,
    note: PINNED_NOTE,
    credit: `${photo.artist}. Photo: ${photo.photographer}. ${photo.license}`,
    creditUrl: photo.page,
  };
}

function docsOrEmpty() {
  return listDocs().catch(() => [] as StudioRow[]);
}

function byId(rows: StudioRow[]) {
  return new Map(rows.map((row) => [row.id, row]));
}

function coercePost(body: PostEdit): PostEdit {
  const rating = ratingFrom(String(body.verdict ?? ""), body.skips, body.sideTags);
  return {
    ...body,
    verdict: rating.verdict,
    skips: body.skips ?? "",
    sideTags: rating.sideTags,
    paragraphs: legacyVerdictProse(String(body.verdict ?? ""), body.paragraphs ?? []),
  };
}

export function postEdit(post: Post): PostEdit {
  const paragraphs = post.blocks.filter((block) => block.type === "p").map((block) => block.text);
  const quote = post.blocks.find((block) => block.type === "quote")?.text ?? "";
  const spotifyUrl = post.media ? `https://open.spotify.com/${post.media.kind}/${post.media.spotifyId}` : "";
  const rating = ratingFrom(post.rating.verdict, post.rating.skips, post.rating.sideTags);
  return {
    title: post.title,
    dek: post.dek,
    date: post.date,
    artist: post.artist,
    work: post.work,
    tags: post.tags,
    verdict: rating.verdict,
    skips: rating.skips ?? "",
    sideTags: rating.sideTags,
    paragraphs,
    quote,
    category: post.category,
    spotifyUrl,
  };
}

function mediaFrom(url: string, fallback?: Media): Media | undefined {
  if (!url) return fallback;
  const id = url.split("/").filter(Boolean).pop() ?? "";
  const kind = url.includes("/album/") ? "album" : "track";
  if (!/^[A-Za-z0-9]{10,40}$/.test(id)) return fallback;
  return { kind, title: "", spotifyId: id };
}

export function postFromEdit(edit: PostEdit, seed: Post | null, slug: string): Post {
  const blocks: Post["blocks"] = [];
  const paragraphs = legacyVerdictProse(
    edit.verdict,
    edit.paragraphs.length ? edit.paragraphs : [edit.dek || edit.title],
  );
  paragraphs.forEach((paragraph, index) => {
    blocks.push({ type: "p", text: paragraph });
    if (index === 0 && edit.quote) blocks.push({ type: "quote", text: edit.quote });
  });
  const rating = ratingFrom(edit.verdict, edit.skips, edit.sideTags);
  return {
    slug,
    title: edit.title,
    dek: edit.dek,
    category: edit.category,
    date: edit.date,
    artist: edit.artist,
    work: edit.work,
    tags: edit.tags,
    rating,
    blocks,
    media: mediaFrom(edit.spotifyUrl, seed?.media),
  };
}

function songEdit(song: Song, pinDate = ""): SongEdit {
  const kind = song.kind ?? "track";
  return {
    title: song.title,
    artist: song.artist,
    year: song.year,
    list: song.list,
    tags: song.tags,
    commentary: [song.commentary[0], song.commentary[1]],
    spotifyUrl: `https://open.spotify.com/${kind}/${song.spotifyId}`,
    spotifyId: song.spotifyId,
    kind,
    youtubeId: song.youtubeId ?? "",
    pinDate,
  };
}

function songFromEdit(edit: SongEdit, seed: Song | null): Song {
  const spotifyId = edit.spotifyId || seed?.spotifyId || "";
  return {
    title: edit.title,
    artist: edit.artist,
    year: edit.year,
    list: edit.list,
    tags: edit.tags.length ? edit.tags : seed?.tags ?? [],
    commentary: [edit.commentary[0] || seed?.commentary[0] || "", edit.commentary[1] || seed?.commentary[1] || ""],
    spotifyId,
    kind: edit.kind || seed?.kind || "track",
    youtubeId: edit.youtubeId || undefined,
  };
}

export async function publishedPosts() {
  const map = byId(await docsOrEmpty());
  const seeds = new Map(POSTS.map((post) => [post.slug, post]));
  const merged = POSTS.map((post) => {
    const row = map.get(`post:${post.slug}`);
    if (!row) return post;
    return postFromEdit(row.body as PostEdit, post, post.slug);
  });
  const extras: Post[] = [];
  for (const row of map.values()) {
    if (row.kind !== "post" || seeds.has(row.slug)) continue;
    extras.push(postFromEdit(row.body as PostEdit, null, row.slug));
  }
  return [...extras, ...merged];
}

export async function publishedPost(slug: string) {
  const posts = await publishedPosts();
  return posts.find((post) => post.slug === slug) ?? null;
}

export async function publishedNeighbors(slug: string) {
  const posts = await publishedPosts();
  const index = posts.findIndex((post) => post.slug === slug);
  return { newer: posts[index - 1] ?? null, older: posts[index + 1] ?? null };
}

export async function publishedSongOnDay(day = pacificDayNumber()) {
  const map = byId(await docsOrEmpty());
  const rotation: Song[] = [];
  const pins: { song: Song; pinDate: string }[] = [];
  for (const seed of seedSongs()) {
    const row = map.get(`song:${seed.spotifyId}`);
    const edit = row ? (row.body as SongEdit) : songEdit(seed);
    const song = songFromEdit(edit, seed);
    rotation.push(song);
    if (edit.pinDate) pins.push({ song, pinDate: edit.pinDate });
  }
  for (const row of map.values()) {
    if (row.kind !== "song" || row.seeded) continue;
    const edit = row.body as SongEdit;
    const song = songFromEdit(edit, null);
    if (!song.spotifyId) continue;
    if (edit.pinDate) pins.push({ song, pinDate: edit.pinDate });
  }
  const iso = isoFromDayNumber(day);
  const pinned = pins.find((item) => item.pinDate === iso);
  const song = pinned?.song ?? rotationSong(rotation, day);
  const presented = presentSong(song, day);
  if (presented.spotify.embed.includes("undefined") || !song.spotifyId) {
    const links = mediaLinks({ kind: song.kind ?? "track", title: song.title, spotifyId: seedSongs()[0].spotifyId });
    return { ...presented, spotify: links.spotify };
  }
  return presented;
}

export async function publishedRecentSongs(count = 10, day = pacificDayNumber()) {
  return Promise.all(Array.from({ length: count }, (_, index) => publishedSongOnDay(day - index)));
}

export async function publishedListicles() {
  const map = byId(await docsOrEmpty());
  return LISTICLES.map((piece) => {
    const row = map.get(`listicle:${piece.slug}`);
    if (!row) return piece;
    const edit = row.body as ListicleEdit;
    return {
      ...piece,
      title: edit.title || piece.title,
      dek: edit.dek || piece.dek,
      pull: edit.pull || piece.pull,
      paragraphs: edit.paragraphs?.length ? edit.paragraphs : piece.paragraphs,
    } satisfies CatalogPiece;
  });
}

export async function publishedAbout() {
  const map = byId(await docsOrEmpty());
  const row = map.get("about");
  if (!row) return { ...ABOUT_SEED, custom: false };
  const edit = row.body as AboutEdit;
  return {
    description: edit.description || ABOUT_SEED.description,
    pull: edit.pull || ABOUT_SEED.pull,
    paragraphs: edit.paragraphs?.length ? edit.paragraphs : ABOUT_SEED.paragraphs,
    custom: true,
  };
}

export async function publishedPinned() {
  const map = byId(await docsOrEmpty());
  const row = map.get("pinned");
  const seed = pinnedSeed();
  if (!row) return { ...seed, custom: false };
  const edit = row.body as PinnedEdit;
  return {
    src: edit.src || seed.src,
    alt: edit.alt || seed.alt,
    note: edit.note || seed.note,
    credit: edit.credit || seed.credit,
    creditUrl: edit.creditUrl || seed.creditUrl,
    custom: true,
  };
}

export async function studioCatalog() {
  const map = byId(await docsOrEmpty());
  const posts = POSTS.map((post) => ({
    id: `post:${post.slug}`,
    slug: post.slug,
    seeded: true,
    href: `/reviews/${post.slug}`,
    custom: map.has(`post:${post.slug}`),
    body: map.has(`post:${post.slug}`) ? coercePost(map.get(`post:${post.slug}`)!.body as PostEdit) : postEdit(post),
  }));
  for (const row of map.values()) {
    if (row.kind === "post" && !row.seeded) {
      posts.unshift({
        id: row.id,
        slug: row.slug,
        seeded: false,
        href: `/reviews/${row.slug}`,
        custom: true,
        body: coercePost(row.body as PostEdit),
      });
    }
  }
  const songs = seedSongs().map((song) => {
    const id = `song:${song.spotifyId}`;
    const saved = map.get(id)?.body as SongEdit | undefined;
    return {
      id,
      slug: song.spotifyId,
      seeded: true,
      href: "/song-of-the-day",
      custom: map.has(id),
      body: saved ?? songEdit(song),
    };
  });
  for (const row of map.values()) {
    if (row.kind === "song" && !row.seeded) {
      songs.push({
        id: row.id,
        slug: row.slug,
        seeded: false,
        href: "/song-of-the-day",
        custom: true,
        body: row.body as SongEdit,
      });
    }
  }
  const listicles = LISTICLES.map((piece) => ({
    id: `listicle:${piece.slug}`,
    slug: piece.slug,
    seeded: true,
    href: piece.path,
    custom: map.has(`listicle:${piece.slug}`),
    body: (map.get(`listicle:${piece.slug}`)?.body as ListicleEdit | undefined) ?? {
      title: piece.title,
      dek: piece.dek,
      pull: piece.pull,
      paragraphs: piece.paragraphs,
    },
  }));
  const about = {
    id: "about",
    slug: "about",
    seeded: true,
    href: "/about",
    custom: map.has("about"),
    body: (map.get("about")?.body as AboutEdit | undefined) ?? ABOUT_SEED,
  };
  const pinned = {
    id: "pinned",
    slug: "pinned",
    seeded: true,
    href: "/",
    custom: map.has("pinned"),
    body: (map.get("pinned")?.body as PinnedEdit | undefined) ?? pinnedSeed(),
  };
  return { posts, songs, listicles, about, pinned };
}
