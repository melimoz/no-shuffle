import "server-only";
import { cache } from "react";
import { appleMusicFor, fetchAppleMusicUrl } from "./apple-music";
import { fetchArtistPhoto } from "./artist-photo";
import { coverFor, coverFromUri, PHOTOS } from "./artwork";
import { LISTICLES, PLAYLIST_PIECES, type CatalogPiece, type KeyTrackNote } from "./catalog";
import {
  POSTS,
  presentSong,
  rotationSong,
  seedSongs,
  type Category,
  type LiveShow,
  type NewsDetails,
  type Post,
  type Song,
  type Verdict,
} from "./content";
import { isVerdict, legacyVerdictProse, ratingFrom } from "./verdicts";
import { appleLinkFrom, mediaLinks, parseBandcampUrl, parseEmbed, spotifyEmbed, spotifyOpen, type Media } from "./embeds";
import { isoFromDayNumber, pacificDayNumber } from "./format";
import { byNewest } from "./order";
import { resolveSiteSettings, settingsForm, type SiteSettingsInput } from "./site-settings";
import { fetchSpotifyCover } from "./spotify-artwork";
import { fetchSpotifyPlaylistTracks } from "./spotify-playlist";
import { seedFavorites, type HouseFavorite } from "./favorites";
import { seedVideos, type ShelfVideo } from "./videos";
import { listDocs, normalizePlaylistTracks, saveDoc, spotifyPlaylistFrom, type StudioRow } from "./studio-store";
import type { CatalogTrack } from "./tracks";

export type PostEdit = {
  title: string;
  dek: string;
  shortDek?: string;
  date: string;
  artist: string;
  work: string;
  tags: string[];
  verdict: Verdict | "";
  skips: string;
  sideTags: string[];
  paragraphs: string[];
  quote: string;
  category: Category;
  format: "album" | "ep" | "song";
  spotifyUrl: string;
  appleUrl?: string;
  bandcampUrl?: string;
  status?: "published" | "draft";
  venue: string;
  city: string;
  showDate: string;
  opener: string;
  newsKeyDate?: string;
  newsLabel?: string;
  newsActionUrl?: string;
  newsActionLabel?: string;
  youtubeId?: string;
  image: string;
  imageCredit?: string;
  imageLicense?: string;
  imageLicenseUrl?: string;
  imagePage?: string;
  cover?: string;
  coverPosition?: string;
  heroImage?: string;
  heroCaption?: string;
  featureLayout?: boolean;
  dropCap?: boolean;
  playlistTracks?: CatalogTrack[];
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
  appleUrl?: string;
  bandcampUrl?: string;
  youtubeId: string;
  pinDate: string;
  cover?: string;
};

export type ListicleEdit = {
  title: string;
  dek: string;
  pull: string;
  paragraphs: string[];
  date?: string;
  stamp?: string;
  subtitle?: string;
  spotifyUrl?: string;
  spotifyId?: string;
  appleUrl?: string;
  cover?: string;
  trackCount?: number;
  tracks?: CatalogTrack[];
  keyTracks?: KeyTrackNote[];
};

export type PlaylistEdit = {
  title: string;
  dek: string;
  date: string;
  stamp: string;
  subtitle: string;
  pull: string;
  paragraphs: string[];
  spotifyUrl: string;
  spotifyId: string;
  appleUrl?: string;
  status?: "published" | "draft";
  cover: string;
  trackCount: number;
  tracks?: CatalogTrack[];
  keyTracks?: KeyTrackNote[];
};

const DEFAULT_LEAD = "listicle:best-of-2026-so-far";

function cleanDate(value: string | undefined, fallback: string) {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : fallback;
}
export type AboutEdit = { description: string; pull: string; paragraphs: string[] };
export type PinnedEdit = { src: string; alt: string; note: string; credit: string; creditUrl: string; target?: string };

const ABOUT_SEED: AboutEdit = {
  description:
    "Melissa Shain on No Shuffle. The Best Of lists are the current rotation. Last.fm is the long archive, scrobbling since April 22, 2010.",
  pull: "If I restart it, it counts. If I only think it would look good on a list, it doesn’t.",
  paragraphs: [
    "Hey, it’s Melissa Shain. From 2009 to 2013 I kept a music blog called The Shizz w/ MMbizz. Song of the day, reviews, [year-end lists](/listicles), the occasional essay, and a poll if I wanted to be told I was wrong. The old posts are in the [archive](/archive), dates and all. Some of them say “roflkopter.” I am leaving that alone.",
    "No Shuffle is me doing it again in 2026. I pick the order. I don’t want the player skipping ahead of the song I put first. I like making the page look like a thing you could leave on a table, but the writing still has to say whether the song is any good. Did I miss your favorite? I probably did. Sorry!",
    "What I’m actually playing: Best of 2026 so far opens with Grace Ives, “Dance With Me.” 2025 opens with Wednesday, “Wound Up Here (By Holdin On).” 2024 opens with Charli xcx, “Sympathy is a knife.” Also in heavy rotation: Geese, Ratboys, Courtney Barnett, Aldous Harding, This Is Lorelei, Waxahatchee, Japanese Breakfast, Wet Leg. That’s what I’ve actually been playing, a playlist with opinions attached.",
    "[Last.fm](https://www.last.fm/user/mmbizz) is the other paper trail, and it has a hole in the middle. I’ve been scrobbling as [mmbizz](https://www.last.fm/user/mmbizz) since April 22, 2010: 115,455 plays across 5,120 artists. Then I lapsed for years, and I still forget to hit scrobble. The all-time chart is piled with the original blog era. Tegan and Sara’s 6,032 lives there, with Fiona Apple and Death Cab for Cutie just behind, because those were the years the logger was awake. Guster is in that top ten too. I still love those records. They are just not what 2026 sounds like over here.",
    "This is noshuffle.net. Start with [today’s song](/song-of-the-day), read the [Dance With Me piece](/reviews/dance-with-me), or [nominate a song](/submit). I wrote a whole thing about ranking a year while it’s still happening, under [Essays](/reviews/ranking-while-its-still-2026).",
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
    target: "",
  };
}

const docsOrEmpty = cache(async function docsOrEmpty() {
  return listDocs().catch(() => [] as StudioRow[]);
});

function byId(rows: StudioRow[]) {
  return new Map(rows.map((row) => [row.id, row]));
}

function liveFields(
  body: Partial<PostEdit>,
): Pick<
  PostEdit,
  "venue" | "city" | "showDate" | "opener" | "image" | "imageCredit" | "imageLicense" | "imageLicenseUrl" | "imagePage"
> {
  return {
    venue: body.venue ?? "",
    city: body.city ?? "",
    showDate: body.showDate ?? "",
    opener: body.opener ?? "",
    image: body.image ?? "",
    imageCredit: body.imageCredit ?? "",
    imageLicense: body.imageLicense ?? "",
    imageLicenseUrl: body.imageLicenseUrl ?? "",
    imagePage: body.imagePage ?? "",
  };
}

function newsFields(body: Partial<PostEdit>): NewsDetails {
  return {
    keyDate: body.newsKeyDate ?? "",
    labelOrTour: body.newsLabel ?? "",
    actionUrl: body.newsActionUrl ?? "",
    actionLabel: body.newsActionLabel ?? "",
    youtubeId: body.youtubeId ?? "",
    image: body.image ?? "",
    imageCredit: body.imageCredit ?? "",
    imageLicense: body.imageLicense ?? "",
    imageLicenseUrl: body.imageLicenseUrl ?? "",
    imagePage: body.imagePage ?? "",
  };
}

function storedFormat(body: { format?: string; spotifyUrl?: string }): PostEdit["format"] {
  if (body.format === "album" || body.format === "ep" || body.format === "song") return body.format;
  return body.spotifyUrl?.includes("/album/") ? "album" : "song";
}

function coercePost(body: PostEdit): PostEdit {
  const live = body.category === "live";
  const unrated = body.category === "news" || body.category === "opinion" || body.category === "essays";
  const rating = ratingFrom(String(body.verdict ?? ""), live || unrated ? "" : body.skips, live || unrated ? [] : body.sideTags);
  const verdict = unrated ? "" : live ? (isVerdict(String(body.verdict ?? "")) ? body.verdict : "") : rating.verdict;
  return {
    ...body,
    ...liveFields(body),
    shortDek: typeof body.shortDek === "string" ? body.shortDek : "",
    newsKeyDate: body.newsKeyDate ?? "",
    newsLabel: body.newsLabel ?? "",
    newsActionUrl: body.newsActionUrl ?? "",
    newsActionLabel: body.newsActionLabel ?? "",
    youtubeId: body.youtubeId ?? "",
    appleUrl: body.appleUrl ?? "",
    bandcampUrl: body.bandcampUrl ?? "",
    status: body.status === "draft" ? "draft" : "published",
    cover: body.cover ?? "",
    coverPosition: typeof body.coverPosition === "string" ? body.coverPosition : "",
    format: storedFormat(body),
    verdict,
    skips: live || unrated ? "" : (body.skips ?? ""),
    sideTags: live || unrated ? [] : rating.sideTags,
    paragraphs: legacyVerdictProse(String(body.verdict ?? ""), body.paragraphs ?? []),
    playlistTracks: Array.isArray(body.playlistTracks) ? body.playlistTracks : undefined,
  };
}

export function postEdit(post: Post): PostEdit {
  const paragraphs = post.blocks.filter((block) => block.type === "p").map((block) => block.text);
  const quote = post.blocks.find((block) => block.type === "quote")?.text ?? "";
  const spotifyUrl =
    post.media?.spotifyId ? `https://open.spotify.com/${post.media.kind}/${post.media.spotifyId}` : "";
  const rating = ratingFrom(post.rating.verdict ?? "", post.rating.skips, post.rating.sideTags);
  const rawPos = (post as Post & { coverPosition?: string }).coverPosition;
  const rawShortDek = (post as Post & { shortDek?: string }).shortDek;
  return {
    title: post.title,
    dek: post.dek,
    shortDek: typeof rawShortDek === "string" ? rawShortDek : "",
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
    format: post.format ?? (post.media?.kind === "album" ? "album" : "song"),
    spotifyUrl,
    appleUrl: post.media?.appleUrl ?? appleMusicFor(post.media?.spotifyId) ?? "",
    bandcampUrl: post.media?.bandcampUrl ?? "",
    status: post.status ?? "published",
    ...liveFields(post.live ?? post.news ?? { imageCredit: post.imageCredit, imagePage: post.imagePage }),
    newsKeyDate: post.news?.keyDate ?? "",
    newsLabel: post.news?.labelOrTour ?? "",
    newsActionUrl: post.news?.actionUrl ?? "",
    newsActionLabel: post.news?.actionLabel ?? "",
    youtubeId: post.news?.youtubeId ?? "",
    cover: post.cover ?? coverFor(post.media?.spotifyId) ?? "",
    coverPosition: typeof rawPos === "string" ? rawPos : "",
    heroImage: post.heroImage ?? "",
    heroCaption: post.heroCaption ?? "",
    featureLayout: Boolean(post.featureLayout),
    dropCap: Boolean(post.dropCap),
  };
}

function mediaFrom(
  url: string,
  fallback?: Media,
  extra?: { appleUrl?: string; bandcampUrl?: string; title?: string },
): Media | undefined {
  let base: Media | undefined = fallback ? { ...fallback } : undefined;
  if (url) {
    const parsed = parseEmbed(url);
    if (!("error" in parsed) && parsed.service === "spotify") {
      const id = parsed.open.split("/").pop() ?? "";
      if (/^[A-Za-z0-9]{10,40}$/.test(id)) {
        base = { kind: parsed.kind, title: extra?.title ?? fallback?.title ?? "", spotifyId: id };
      }
    }
  }
  const parsedApple = extra?.appleUrl ? parseEmbed(extra.appleUrl) : null;
  const appleEmbed = parsedApple && !("error" in parsedApple) && parsedApple.service === "apple" ? parsedApple : null;
  const validBandcamp = parseBandcampUrl(extra?.bandcampUrl) ?? undefined;

  if (!base) {
    if (appleEmbed) {
      base = { kind: appleEmbed.kind, title: extra?.title ?? "", appleUrl: appleEmbed.open };
    } else if (validBandcamp) {
      base = { kind: "track", title: extra?.title ?? "", bandcampUrl: validBandcamp };
    } else {
      return undefined;
    }
  }
  const appleUrl = appleEmbed?.open || base.appleUrl || appleMusicFor(base.spotifyId) || undefined;
  const bandcampUrl = validBandcamp || base.bandcampUrl || undefined;
  return { ...base, title: base.title || extra?.title || "", appleUrl, bandcampUrl };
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
  const live = edit.category === "live";
  const news = edit.category === "news";
  const unrated = news || edit.category === "opinion" || edit.category === "essays";
  const rating = unrated
    ? { verdict: null, skips: null, sideTags: [] }
    : live
      ? { verdict: isVerdict(edit.verdict) ? edit.verdict : null, skips: null, sideTags: [] }
      : ratingFrom(edit.verdict, edit.skips, edit.sideTags);
  const show: LiveShow = liveFields(edit);
  const dispatch: NewsDetails = newsFields(edit);
  const seedPos = seed ? (seed as Post & { coverPosition?: string }).coverPosition : undefined;
  const seedShortDek = seed ? (seed as Post & { shortDek?: string }).shortDek : undefined;
  const post: Post & { coverPosition?: string; shortDek?: string } = {
    slug,
    title: edit.title,
    dek: edit.dek,
    shortDek: edit.shortDek || seedShortDek || undefined,
    category: edit.category,
    format: edit.category === "review" ? storedFormat(edit) : undefined,
    date: edit.date,
    artist: edit.artist,
    work: edit.work,
    tags: edit.tags,
    rating,
    blocks,
    media: mediaFrom(edit.spotifyUrl, seed?.media, {
      appleUrl: edit.appleUrl,
      bandcampUrl: edit.bandcampUrl,
      title: edit.work || edit.title,
    }),
    live: live ? show : undefined,
    news: news ? dispatch : undefined,
    cover: edit.cover || seed?.cover || undefined,
    coverPosition: edit.coverPosition || seedPos || undefined,
    imageCredit: edit.imageCredit || seed?.imageCredit || undefined,
    imagePage: edit.imagePage || seed?.imagePage || undefined,
    heroImage: edit.heroImage || seed?.heroImage || undefined,
    heroCaption: edit.heroCaption || seed?.heroCaption || undefined,
    featureLayout: Boolean(edit.featureLayout ?? seed?.featureLayout),
    dropCap: Boolean(edit.dropCap ?? seed?.dropCap),
  };
  return post;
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
    appleUrl: song.appleUrl ?? appleMusicFor(song.spotifyId) ?? "",
    bandcampUrl: song.bandcampUrl ?? "",
    youtubeId: song.youtubeId ?? "",
    pinDate,
    cover: song.cover ?? coverFor(song.spotifyId) ?? "",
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
    appleUrl: edit.appleUrl || seed?.appleUrl || appleMusicFor(spotifyId) || undefined,
    bandcampUrl: edit.bandcampUrl || seed?.bandcampUrl || undefined,
    youtubeId: edit.youtubeId || undefined,
    cover: edit.cover || seed?.cover || undefined,
  };
}

async function resolvePostCover(post: Post, row: StudioRow | null): Promise<Post> {
  let next = post;
  const media = next.media;
  const isLive = next.category === "live";
  const isNews = next.category === "news";
  const needCover =
    !isLive &&
    !next.cover &&
    Boolean(media?.spotifyId && !coverFor(media.spotifyId));
  const bakedApple = media?.spotifyId ? appleMusicFor(media.spotifyId) : null;
  if (media && !media.appleUrl && bakedApple) {
    next = { ...next, media: { ...media, appleUrl: bakedApple } };
  }
  const needApple = Boolean(
    row &&
      next.media?.spotifyId &&
      (next.media.kind === "track" || next.media.kind === "album") &&
      !next.media.appleUrl &&
      next.artist,
  );
  const needArtistPhoto = Boolean(
    row &&
      next.artist &&
      ((isLive && !next.live?.image) ||
        (isNews && !next.news?.image && !next.cover && !media?.spotifyId && !next.news?.youtubeId)),
  );
  if (!needCover && !needApple && !needArtistPhoto) return next;

  const [cover, appleUrl, artistPhoto] = await Promise.all([
    needCover && media?.spotifyId ? fetchSpotifyCover(media.kind, media.spotifyId) : Promise.resolve(null),
    needApple && next.media?.spotifyId && (next.media.kind === "track" || next.media.kind === "album")
      ? fetchAppleMusicUrl({
          kind: next.media.kind,
          artist: next.artist,
          title: next.work || next.title,
          spotifyId: next.media.spotifyId,
        })
      : Promise.resolve(null),
    needArtistPhoto ? fetchArtistPhoto(next.artist) : Promise.resolve(null),
  ]);

  let changed = false;
  if (cover) {
    next = { ...next, cover };
    if (row) {
      row.body = { ...row.body, cover };
      changed = true;
    }
  }
  if (appleUrl && next.media) {
    next = { ...next, media: { ...next.media, appleUrl } };
    if (row) {
      row.body = { ...row.body, appleUrl };
      changed = true;
    }
  }
  if (artistPhoto) {
    if (next.live) {
      next = {
        ...next,
        live: {
          ...next.live,
          image: artistPhoto.src,
          imageCredit: artistPhoto.credit,
          imageLicense: artistPhoto.license,
          imageLicenseUrl: artistPhoto.licenseUrl,
          imagePage: artistPhoto.page,
        },
      };
    } else if (next.news) {
      next = {
        ...next,
        news: {
          ...next.news,
          image: artistPhoto.src,
          imageCredit: artistPhoto.credit,
          imageLicense: artistPhoto.license,
          imageLicenseUrl: artistPhoto.licenseUrl,
          imagePage: artistPhoto.page,
        },
      };
    }
    if (row) {
      row.body = {
        ...row.body,
        image: artistPhoto.src,
        imageCredit: artistPhoto.credit,
        imageLicense: artistPhoto.license,
        imageLicenseUrl: artistPhoto.licenseUrl,
        imagePage: artistPhoto.page,
      };
      changed = true;
    }
  }
  if (row && changed) {
    await saveDoc({ ...row, body: row.body }).catch(() => undefined);
  }
  return next;
}

function isDeleted(row: StudioRow | null | undefined) {
  return Boolean(row?.body && (row.body as { deleted?: unknown }).deleted === true);
}

function isDraft(row: StudioRow | null | undefined) {
  return Boolean(row?.body && (row.body as { status?: unknown }).status === "draft");
}

function isFutureDate(date: string | undefined): boolean {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  return date > isoFromDayNumber(pacificDayNumber());
}

export async function publishedPosts() {
  const map = byId(await docsOrEmpty());
  const seeds = new Map(POSTS.map((post) => [post.slug, post]));
  const entries: { post: Post; row: StudioRow | null }[] = [];
  for (const post of POSTS) {
    const row = map.get(`post:${post.slug}`) ?? null;
    if (isDeleted(row) || isDraft(row) || (!row && post.status === "draft")) continue;
    const candidate = row ? postFromEdit(row.body as PostEdit, post, post.slug) : post;
    if (isFutureDate(candidate.date)) continue;
    entries.push({ post: candidate, row });
  }
  for (const row of map.values()) {
    if (row.kind !== "post" || seeds.has(row.slug) || isDeleted(row) || isDraft(row)) continue;
    const candidate = postFromEdit(row.body as PostEdit, null, row.slug);
    if (isFutureDate(candidate.date)) continue;
    entries.unshift({ post: candidate, row });
  }
  const resolved = await Promise.all(entries.map(({ post, row }) => resolvePostCover(post, row)));
  return byNewest(resolved);
}

export async function publishedPost(slug: string) {
  const posts = await publishedPosts();
  return posts.find((post) => post.slug === slug) ?? null;
}

/**
 * Returns CatalogPiece entries for any published post (review, news, opinion,
 * essays, live) that has an embedded Spotify playlist. Tracks are cached on the
 * post's Studio row as `playlistTracks` so Spotify is only hit once.
 */
export async function publishedPostPlaylists(): Promise<CatalogPiece[]> {
  const [posts, rows] = await Promise.all([publishedPosts(), docsOrEmpty()]);
  const map = byId(rows);
  const playlistPosts = posts.filter((post) => post.media?.kind === "playlist" && post.media.spotifyId);
  if (!playlistPosts.length) return [];

  const resolved = await Promise.all(
    playlistPosts.map(async (post): Promise<CatalogPiece | null> => {
      const spotifyId = post.media?.spotifyId;
      if (!spotifyId) return null;
      const row = map.get(`post:${post.slug}`) ?? null;
      const stored = normalizePlaylistTracks((row?.body as PostEdit | undefined)?.playlistTracks);
      let tracks = stored;
      let cover = post.cover;

      if (!tracks.length) {
        const synced = await fetchSpotifyPlaylistTracks(spotifyId).catch(() => null);
        if (synced?.tracks.length) {
          tracks = synced.tracks;
          if (!cover && synced.cover) cover = synced.cover;
          if (row) {
            row.body = {
              ...row.body,
              playlistTracks: synced.tracks,
              ...(cover && !row.body.cover ? { cover } : {}),
            };
            await saveDoc({ ...row, body: row.body }).catch(() => undefined);
          }
        }
      }

      if (!tracks.length) return null;
      const apple = post.media?.appleUrl ? appleLinkFrom(post.media.appleUrl, ["playlist"]) : undefined;
      return {
        key: `post:${post.slug}`,
        slug: post.slug,
        path: `/reviews/${post.slug}`,
        kind: "playlist",
        title: post.title,
        subtitle: post.artist || "Melissa Shain",
        dek: post.dek,
        date: post.date,
        stamp: post.category.toUpperCase(),
        paragraphs: [],
        pull: "",
        id: spotifyId,
        url: spotifyOpen("playlist", spotifyId),
        embedUrl: spotifyEmbed("playlist", spotifyId),
        trackCount: tracks.length,
        tracks,
        cover: cover || (tracks[0] ? coverFromUri(tracks[0].uri) ?? undefined : undefined),
        appleUrl: apple ? apple.open : undefined,
        apple,
      };
    }),
  );

  return resolved.filter((item): item is CatalogPiece => item !== null);
}

export async function previewPost(slug: string) {
  const map = byId(await docsOrEmpty());
  const row = map.get(`post:${slug}`) ?? null;
  if (isDeleted(row)) return null;
  const seed = POSTS.find((post) => post.slug === slug) ?? null;
  if (!row) return seed;
  return postFromEdit(row.body as PostEdit, seed, slug);
}

export async function publishedNeighbors(slug: string) {
  const posts = await publishedPosts();
  const index = posts.findIndex((post) => post.slug === slug);
  return { newer: posts[index - 1] ?? null, older: posts[index + 1] ?? null };
}

type SongEntry = { song: Song; row: StudioRow | null };

function songPools(map: Map<string, StudioRow>) {
  const rotation: SongEntry[] = [];
  const pins: { entry: SongEntry; pinDate: string }[] = [];
  for (const seed of seedSongs()) {
    const row = map.get(`song:${seed.spotifyId}`) ?? null;
    if (isDeleted(row)) continue;
    const edit = row ? (row.body as SongEdit) : songEdit(seed);
    const song = songFromEdit(edit, seed);
    const entry = { song, row };
    rotation.push(entry);
    if (edit.pinDate) pins.push({ entry, pinDate: edit.pinDate });
  }
  for (const row of map.values()) {
    if (row.kind !== "song" || row.seeded || isDeleted(row)) continue;
    const edit = row.body as SongEdit;
    const song = songFromEdit(edit, null);
    if (!song.spotifyId) continue;
    if (edit.pinDate) pins.push({ entry: { song, row }, pinDate: edit.pinDate });
  }
  return { rotation, pins };
}

async function resolvePresentedSong(pools: ReturnType<typeof songPools>, day: number) {
  const iso = isoFromDayNumber(day);
  const pinned = pools.pins.find((item) => item.pinDate === iso);
  const entry =
    pinned?.entry ??
    (pools.rotation.length
      ? (() => {
          const song = rotationSong(
            pools.rotation.map((item) => item.song),
            day,
          );
          return pools.rotation.find((item) => item.song === song) ?? { song, row: null };
        })()
      : pools.pins[0]?.entry ?? { song: seedSongs()[0], row: null });
  const { song, row } = entry;
  let presented = presentSong(song, day);
  const needCover = Boolean(!presented.cover && song.spotifyId);
  const needApple = Boolean(!presented.apple && song.spotifyId && row && song.artist && song.title);
  if (needCover || needApple) {
    const [cover, appleUrl] = await Promise.all([
      needCover ? fetchSpotifyCover(song.kind ?? "track", song.spotifyId) : Promise.resolve(null),
      needApple
        ? fetchAppleMusicUrl({
            kind: song.kind ?? "track",
            artist: song.artist,
            title: song.title,
            spotifyId: song.spotifyId,
          })
        : Promise.resolve(null),
    ]);
    let changed = false;
    if (cover) {
      presented = { ...presented, cover };
      if (row) {
        row.body = { ...row.body, cover };
        changed = true;
      }
    }
    if (appleUrl) {
      const apple = appleLinkFrom(appleUrl, ["track", "album"]);
      if (apple) presented = { ...presented, appleUrl, apple };
      if (row) {
        row.body = { ...row.body, appleUrl };
        changed = true;
      }
    }
    if (row && changed) {
      await saveDoc({ ...row, body: row.body }).catch(() => undefined);
    }
  }
  if (presented.spotify.embed.includes("undefined") || !song.spotifyId) {
    const links = mediaLinks({ kind: song.kind ?? "track", title: song.title, spotifyId: seedSongs()[0].spotifyId });
    return { ...presented, spotify: links.spotify ?? presented.spotify };
  }
  return presented;
}

export async function publishedSongOnDay(day = pacificDayNumber()) {
  const map = byId(await docsOrEmpty());
  return resolvePresentedSong(songPools(map), day);
}

export async function publishedRecentSongs(count = 10, day = pacificDayNumber()) {
  const map = byId(await docsOrEmpty());
  const pools = songPools(map);
  return Promise.all(Array.from({ length: count }, (_, index) => resolvePresentedSong(pools, day - index)));
}

export async function publishedAllSongs() {
  const map = byId(await docsOrEmpty());
  const pools = songPools(map);
  const seen = new Set<string>();
  const out: { song: Song; pinDate: string }[] = [];
  for (const item of pools.pins) {
    const key = `${item.entry.song.spotifyId}:${item.pinDate}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ song: item.entry.song, pinDate: item.pinDate });
  }
  for (const entry of pools.rotation) {
    if (out.some((item) => item.song.spotifyId === entry.song.spotifyId)) continue;
    out.push({ song: entry.song, pinDate: "" });
  }
  return out;
}

function listicleFromEdit(edit: ListicleEdit, seed: CatalogPiece | null, slug: string): CatalogPiece | null {
  const parsed = edit.spotifyUrl ? spotifyPlaylistFrom(edit.spotifyUrl) : null;
  const spotifyId = edit.spotifyId || parsed?.id || seed?.id || "";
  if (!spotifyId) return null;
  const spotifyChanged = Boolean(seed && spotifyId !== seed.id);
  const storedTracks = normalizePlaylistTracks(edit.tracks);
  const tracks = storedTracks.length > 0 ? storedTracks : seed && !spotifyChanged ? seed.tracks : [];
  const rawCount = typeof edit.trackCount === "number" ? edit.trackCount : Number(edit.trackCount || 0);
  const trackCount =
    Number.isFinite(rawCount) && rawCount > 0 ? Math.round(rawCount) : tracks.length || seed?.trackCount || 0;
  const apple = appleLinkFrom(edit.appleUrl, ["playlist"]);
  const keyTracks = Array.isArray(edit.keyTracks)
    ? edit.keyTracks.filter((item) => item && Number.isInteger(item.position) && item.position > 0 && item.note?.trim())
    : seed?.keyTracks;
  return {
    key: seed?.key ?? `listicle:${slug}`,
    slug,
    path: seed?.path ?? `/listicles/${slug}`,
    kind: "listicle",
    title: edit.title || seed?.title || "Untitled",
    subtitle: edit.subtitle || seed?.subtitle || "Melissa Shain",
    dek: edit.dek || seed?.dek || "",
    date: cleanDate(edit.date, seed?.date ?? new Date().toISOString().slice(0, 10)),
    stamp: edit.stamp || seed?.stamp || "BEST OF",
    paragraphs: edit.paragraphs?.length ? edit.paragraphs : seed?.paragraphs ?? [],
    pull: edit.pull ?? seed?.pull ?? "",
    id: spotifyId,
    url: spotifyOpen("playlist", spotifyId),
    embedUrl: spotifyEmbed("playlist", spotifyId),
    trackCount,
    tracks,
    keyTracks,
    cover: edit.cover || seed?.cover || (tracks[0] ? coverFromUri(tracks[0].uri) ?? undefined : undefined),
    appleUrl: apple ? apple.open : undefined,
    apple,
  };
}

export async function publishedListicles() {
  const map = byId(await docsOrEmpty());
  const seeds = new Map(LISTICLES.map((piece) => [piece.slug, piece]));
  const entries: { piece: CatalogPiece; row: StudioRow | null }[] = [];

  for (const seed of LISTICLES) {
    const row = map.get(`listicle:${seed.slug}`) ?? null;
    if (isDeleted(row) || isDraft(row)) continue;
    if (!row) {
      if (!isFutureDate(seed.date)) entries.push({ piece: seed, row: null });
    } else {
      const piece = listicleFromEdit(row.body as ListicleEdit, seed, seed.slug);
      if (piece && !isFutureDate(piece.date)) entries.push({ piece, row });
    }
  }

  for (const row of map.values()) {
    if (row.kind !== "listicle" || seeds.has(row.slug) || isDeleted(row) || isDraft(row)) continue;
    const piece = listicleFromEdit(row.body as ListicleEdit, null, row.slug);
    if (piece && !isFutureDate(piece.date)) entries.unshift({ piece, row });
  }

  const resolved = await Promise.all(
    entries.map(async ({ piece }) => {
      if (!piece.tracks.length && piece.id) {
        const synced = await fetchSpotifyPlaylistTracks(piece.id).catch(() => null);
        if (synced) {
          return {
            ...piece,
            tracks: synced.tracks.length ? synced.tracks : piece.tracks,
            trackCount: piece.trackCount > 0 ? piece.trackCount : synced.tracks.length,
            cover: piece.cover || synced.cover || undefined,
          };
        }
      }
      return piece;
    }),
  );

  return resolved.sort((left, right) => (left.date === right.date ? 0 : left.date < right.date ? 1 : -1));
}

function playlistEdit(piece: CatalogPiece): PlaylistEdit {
  return {
    title: piece.title,
    dek: piece.dek,
    date: piece.date,
    stamp: piece.stamp,
    subtitle: piece.subtitle,
    pull: piece.pull,
    paragraphs: piece.paragraphs,
    spotifyUrl: piece.url,
    spotifyId: piece.id,
    appleUrl: piece.appleUrl ?? "",
    status: "published",
    cover: piece.cover ?? (piece.tracks[0] ? coverFromUri(piece.tracks[0].uri) ?? "" : ""),
    trackCount: piece.trackCount,
    tracks: piece.tracks,
    keyTracks: piece.keyTracks ?? [],
  };
}

function playlistFromEdit(edit: PlaylistEdit, seed: CatalogPiece | null, slug: string): CatalogPiece | null {
  const parsed = spotifyPlaylistFrom(edit.spotifyUrl);
  const spotifyId = edit.spotifyId || parsed?.id || seed?.id || "";
  if (!spotifyId) return null;
  const spotifyChanged = Boolean(seed && spotifyId !== seed.id);
  const storedTracks = normalizePlaylistTracks(edit.tracks);
  const tracks = storedTracks.length > 0 ? storedTracks : seed && !spotifyChanged ? seed.tracks : [];
  const rawCount = typeof edit.trackCount === "number" ? edit.trackCount : Number(edit.trackCount || 0);
  const trackCount =
    Number.isFinite(rawCount) && rawCount > 0 ? Math.round(rawCount) : tracks.length;
  const apple = appleLinkFrom(edit.appleUrl, ["playlist"]);
  const keyTracks = Array.isArray(edit.keyTracks)
    ? edit.keyTracks.filter((item) => item && Number.isInteger(item.position) && item.position > 0 && item.note?.trim())
    : seed?.keyTracks;
  return {
    key: seed?.key ?? `playlist:${slug}`,
    slug,
    path: `/playlists/${slug}`,
    kind: "playlist",
    title: edit.title || seed?.title || "Untitled",
    subtitle: edit.subtitle || seed?.subtitle || "Melissa Shain",
    dek: edit.dek || seed?.dek || "",
    date: cleanDate(edit.date, seed?.date ?? new Date().toISOString().slice(0, 10)),
    stamp: edit.stamp || seed?.stamp || "MIX",
    paragraphs: edit.paragraphs?.length ? edit.paragraphs : seed?.paragraphs ?? [],
    pull: edit.pull ?? seed?.pull ?? "",
    id: spotifyId,
    url: spotifyOpen("playlist", spotifyId),
    embedUrl: spotifyEmbed("playlist", spotifyId),
    trackCount,
    tracks,
    keyTracks,
    cover: edit.cover || (tracks[0] ? coverFromUri(tracks[0].uri) ?? undefined : undefined),
    appleUrl: apple ? apple.open : undefined,
    apple,
  };
}

async function resolvePlaylistData(piece: CatalogPiece, row: StudioRow | null): Promise<CatalogPiece> {
  let next = piece;
  const needTracks = Boolean(row && next.tracks.length === 0 && next.id);
  const needCover = Boolean(!next.cover && !(next.tracks[0] && coverFromUri(next.tracks[0].uri)) && next.id);
  if (!needTracks && !needCover) return next;

  let changed = false;
  if (needTracks) {
    const synced = await fetchSpotifyPlaylistTracks(next.id);
    if (synced?.tracks.length) {
      const nextCount = next.trackCount > 0 ? next.trackCount : synced.tracks.length;
      const nextCover = next.cover || synced.cover || undefined;
      next = { ...next, tracks: synced.tracks, trackCount: nextCount, cover: nextCover };
      if (row) {
        row.body = {
          ...row.body,
          tracks: synced.tracks,
          trackCount: nextCount,
          ...(nextCover ? { cover: nextCover } : {}),
        };
        changed = true;
      }
    }
  }
  if (!next.cover && !(next.tracks[0] && coverFromUri(next.tracks[0].uri)) && next.id) {
    const cover = await fetchSpotifyCover("playlist", next.id);
    if (cover) {
      next = { ...next, cover };
      if (row) {
        row.body = { ...row.body, cover };
        changed = true;
      }
    }
  }
  if (row && changed) {
    await saveDoc({ ...row, body: row.body }).catch(() => undefined);
  }
  return next;
}

export async function publishedPlaylists() {
  const map = byId(await docsOrEmpty());
  const seeds = new Map(PLAYLIST_PIECES.map((piece) => [piece.slug, piece]));
  const entries: { piece: CatalogPiece; row: StudioRow | null }[] = [];
  for (const seed of PLAYLIST_PIECES) {
    const row = map.get(`playlist:${seed.slug}`) ?? null;
    if (isDeleted(row) || isDraft(row)) continue;
    if (!row) {
      if (!isFutureDate(seed.date)) entries.push({ piece: seed, row: null });
    } else {
      const piece = playlistFromEdit(row.body as PlaylistEdit, seed, seed.slug);
      if (piece && !isFutureDate(piece.date)) entries.push({ piece, row });
    }
  }
  for (const row of map.values()) {
    if (row.kind !== "playlist" || seeds.has(row.slug) || isDeleted(row) || isDraft(row)) continue;
    const piece = playlistFromEdit(row.body as PlaylistEdit, null, row.slug);
    if (piece && !isFutureDate(piece.date)) entries.unshift({ piece, row });
  }
  const resolved = await Promise.all(entries.map(({ piece, row }) => resolvePlaylistData(piece, row)));
  return [...resolved].sort((left, right) => (left.date === right.date ? 0 : left.date < right.date ? 1 : -1));
}

export async function publishedPlaylist(slug: string) {
  const playlists = await publishedPlaylists();
  return playlists.find((piece) => piece.slug === slug) ?? null;
}

export async function enrichPlaylistRuntime(piece: CatalogPiece): Promise<CatalogPiece> {
  if (!piece.id || !piece.tracks.length) return piece;
  const hasDurations = piece.tracks.some((t) => typeof t.durationMs === "number" && t.durationMs > 0);
  if (hasDurations) return piece;

  const synced = await fetchSpotifyPlaylistTracks(piece.id).catch(() => null);
  if (!synced?.tracks.length) return piece;

  const byUri = new Map<string, number>();
  for (const track of synced.tracks) {
    if (typeof track.durationMs === "number" && track.durationMs > 0) {
      byUri.set(track.uri, track.durationMs);
    }
  }
  if (byUri.size === 0) return piece;

  const updatedTracks = piece.tracks.map((track) => {
    const durationMs = byUri.get(track.uri);
    return durationMs ? { ...track, durationMs } : track;
  });

  const map = byId(await docsOrEmpty());
  const row = map.get(`playlist:${piece.slug}`);
  if (row) {
    await saveDoc({ ...row, body: { ...row.body, tracks: updatedTracks } }).catch(() => undefined);
  }

  return { ...piece, tracks: updatedTracks };
}

export async function publishedLead() {
  const map = byId(await docsOrEmpty());
  const raw = map.get("lead")?.body?.target;
  const target = typeof raw === "string" && /^(post|listicle|playlist):[a-z0-9-]{1,80}$/.test(raw) ? raw : DEFAULT_LEAD;
  const [kind, slug] = target.split(":");
  if (kind === "post") {
    const post = (await publishedPosts()).find((item) => item.slug === slug);
    if (post) return { kind: "post" as const, post };
  }
  if (kind === "playlist") {
    const piece = (await publishedPlaylists()).find((item) => item.slug === slug);
    if (piece) return { kind: "playlist" as const, piece };
  }
  const listicles = await publishedListicles();
  const wanted = kind === "listicle" ? slug : "best-of-2026-so-far";
  const piece =
    listicles.find((item) => item.slug === wanted) ??
    listicles.find((item) => item.slug === "best-of-2026-so-far") ??
    listicles[0];
  return { kind: "listicle" as const, piece };
}

export async function publishedBanner() {
  const map = byId(await docsOrEmpty());
  const body = map.get("settings")?.body as
    | { bannerTarget?: unknown; bannerLabel?: unknown; bannerText?: unknown }
    | undefined;
  const rawTarget = typeof body?.bannerTarget === "string" ? body.bannerTarget.trim() : "";
  if (!rawTarget || !/^(post|listicle|playlist):[a-z0-9-]{1,80}$/.test(rawTarget)) {
    return null;
  }
  const [kind, slug] = rawTarget.split(":");
  const customLabel = typeof body?.bannerLabel === "string" ? body.bannerLabel.trim() : "";
  const customText = typeof body?.bannerText === "string" ? body.bannerText.trim() : "";

  if (kind === "post") {
    const post = (await publishedPosts()).find((item) => item.slug === slug);
    if (!post) return null;
    return {
      href: `/reviews/${post.slug}`,
      label: customLabel || "FEATURED",
      text: customText || post.title,
    };
  }
  if (kind === "playlist") {
    const piece = (await publishedPlaylists()).find((item) => item.slug === slug);
    if (!piece) return null;
    return {
      href: piece.path,
      label: customLabel || piece.stamp || "PLAYLIST",
      text: customText || piece.title,
    };
  }
  const piece = (await publishedListicles()).find((item) => item.slug === slug);
  if (!piece) return null;
  return {
    href: piece.path,
    label: customLabel || "BEST OF",
    text: customText || piece.title,
  };
}

export async function publishedVideos() {
  const row = byId(await docsOrEmpty()).get("videos");
  const items = row?.body.items;
  if (!Array.isArray(items) || items.length === 0) return seedVideos();
  return items as ShelfVideo[];
}

export async function publishedFavorites() {
  const row = byId(await docsOrEmpty()).get("favorites");
  const items = row?.body.items;
  if (!Array.isArray(items) || items.length === 0) return seedFavorites();
  return items as HouseFavorite[];
}

export const publishedSiteSettings = cache(async function publishedSiteSettings() {
  const map = byId(await docsOrEmpty());
  const saved = map.get("settings");
  const about = map.get("about")?.body as AboutEdit | undefined;
  return resolveSiteSettings(saved ? (saved.body as SiteSettingsInput) : null, about?.pull);
});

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
  const rawTarget = typeof edit.target === "string" ? edit.target.trim() : "";
  if (rawTarget && /^(post|listicle|playlist):[a-z0-9-]{1,80}$/.test(rawTarget)) {
    const [kind, slug] = rawTarget.split(":");
    if (kind === "post") {
      const post = (await publishedPosts()).find((item) => item.slug === slug);
      if (post) {
        return {
          src: edit.src || post.cover || post.live?.image || post.news?.image || seed.src,
          alt: edit.alt || post.title,
          note: edit.note || post.dek || "",
          credit: edit.credit || seed.credit,
          creditUrl: edit.creditUrl || seed.creditUrl,
          target: rawTarget,
          href: `/reviews/${post.slug}`,
          title: post.title,
          meta: [post.artist, post.date].filter(Boolean).join(" · "),
          custom: true,
        };
      }
    } else if (kind === "listicle") {
      const piece = (await publishedListicles()).find((item) => item.slug === slug);
      if (piece) {
        const firstCover = piece.cover || (piece.tracks[0] ? coverFromUri(piece.tracks[0].uri) : null);
        return {
          src: edit.src || firstCover || seed.src,
          alt: edit.alt || piece.title,
          note: edit.note || piece.dek || "",
          credit: edit.credit || seed.credit,
          creditUrl: edit.creditUrl || seed.creditUrl,
          target: rawTarget,
          href: piece.path,
          title: piece.title,
          meta: [piece.subtitle, piece.date].filter(Boolean).join(" · "),
          custom: true,
        };
      }
    } else if (kind === "playlist") {
      const piece = (await publishedPlaylists()).find((item) => item.slug === slug);
      if (piece) {
        const firstCover = piece.cover || (piece.tracks[0] ? coverFromUri(piece.tracks[0].uri) : null);
        return {
          src: edit.src || firstCover || seed.src,
          alt: edit.alt || piece.title,
          note: edit.note || piece.dek || "",
          credit: edit.credit || seed.credit,
          creditUrl: edit.creditUrl || seed.creditUrl,
          target: rawTarget,
          href: piece.path,
          title: piece.title,
          meta: [piece.subtitle, piece.date].filter(Boolean).join(" · "),
          custom: true,
        };
      }
    }
  }
  return {
    src: edit.src || seed.src,
    alt: edit.alt || seed.alt,
    note: edit.note || seed.note,
    credit: edit.credit || seed.credit,
    creditUrl: edit.creditUrl || seed.creditUrl,
    target: rawTarget,
    custom: true,
  };
}

export async function studioCatalog() {
  const map = byId(await docsOrEmpty());
  const trash: { id: string; kind: "post" | "song" | "playlist" | "listicle"; slug: string; title: string }[] = [];
  const posts: {
    id: string;
    slug: string;
    seeded: boolean;
    href: string;
    custom: boolean;
    body: PostEdit;
  }[] = [];
  for (const post of POSTS) {
    const id = `post:${post.slug}`;
    const row = map.get(id);
    if (isDeleted(row)) {
      trash.push({ id, kind: "post", slug: post.slug, title: post.title });
      continue;
    }
    const saved = row ? coercePost(row.body as PostEdit) : null;
    const media = saved ? mediaFrom(saved.spotifyUrl, post.media) : post.media;
    const body = saved
      ? {
          ...saved,
          cover: saved.cover || coverFor(media?.spotifyId) || "",
          appleUrl: saved.appleUrl || appleMusicFor(media?.spotifyId) || "",
          bandcampUrl: saved.bandcampUrl || "",
        }
      : postEdit(post);
    posts.push({
      id,
      slug: post.slug,
      seeded: true,
      href: `/reviews/${post.slug}`,
      custom: Boolean(row),
      body,
    });
  }
  const customPostRows = [...map.values()].filter((row) => row.kind === "post" && !row.seeded && !isDeleted(row));
  const customPosts = await Promise.all(
    customPostRows.map(async (row) => {
      const edit = coercePost(row.body as PostEdit);
      const media = mediaFrom(edit.spotifyUrl, undefined, {
        appleUrl: edit.appleUrl,
        bandcampUrl: edit.bandcampUrl,
      });
      const isLive = edit.category === "live";
      const isNews = edit.category === "news";
      let cover = edit.cover || coverFor(media?.spotifyId) || "";
      let appleUrl = edit.appleUrl || appleMusicFor(media?.spotifyId) || "";
      let image = edit.image || "";
      let imageCredit = edit.imageCredit || "";
      let imageLicense = edit.imageLicense || "";
      let imageLicenseUrl = edit.imageLicenseUrl || "";
      let imagePage = edit.imagePage || "";
      const needCover = Boolean(!isLive && !cover && media?.spotifyId);
      const needApple = Boolean(
        !appleUrl && media?.spotifyId && (media.kind === "track" || media.kind === "album") && edit.artist,
      );
      const needArtistPhoto = Boolean(
        edit.artist &&
          !image &&
          (isLive || (isNews && !cover && !media?.spotifyId && !edit.youtubeId)),
      );
      if (needCover || needApple || needArtistPhoto) {
        const [resolvedCover, resolvedApple, resolvedPhoto] = await Promise.all([
          needCover && media?.spotifyId ? fetchSpotifyCover(media.kind, media.spotifyId) : Promise.resolve(null),
          needApple && media?.spotifyId && (media.kind === "track" || media.kind === "album")
            ? fetchAppleMusicUrl({
                kind: media.kind,
                artist: edit.artist,
                title: edit.work || edit.title,
                spotifyId: media.spotifyId,
              })
            : Promise.resolve(null),
          needArtistPhoto ? fetchArtistPhoto(edit.artist) : Promise.resolve(null),
        ]);
        let changed = false;
        if (resolvedCover) {
          cover = resolvedCover;
          row.body = { ...row.body, cover };
          changed = true;
        }
        if (resolvedApple) {
          appleUrl = resolvedApple;
          row.body = { ...row.body, appleUrl };
          changed = true;
        }
        if (resolvedPhoto) {
          image = resolvedPhoto.src;
          imageCredit = resolvedPhoto.credit;
          imageLicense = resolvedPhoto.license;
          imageLicenseUrl = resolvedPhoto.licenseUrl;
          imagePage = resolvedPhoto.page;
          row.body = { ...row.body, image, imageCredit, imageLicense, imageLicenseUrl, imagePage };
          changed = true;
        }
        if (changed) {
          await saveDoc({ ...row, body: row.body }).catch(() => undefined);
        }
      }
      return {
        id: row.id,
        slug: row.slug,
        seeded: false,
        href: `/reviews/${row.slug}`,
        custom: true,
        body: {
          ...edit,
          cover,
          appleUrl,
          bandcampUrl: edit.bandcampUrl || "",
          image,
          imageCredit,
          imageLicense,
          imageLicenseUrl,
          imagePage,
        },
      };
    }),
  );
  posts.unshift(...customPosts);
  const songs: {
    id: string;
    slug: string;
    seeded: boolean;
    href: string;
    custom: boolean;
    body: SongEdit;
  }[] = [];
  for (const song of seedSongs()) {
    const id = `song:${song.spotifyId}`;
    const row = map.get(id);
    if (isDeleted(row)) {
      trash.push({ id, kind: "song", slug: song.spotifyId, title: `${song.artist} - ${song.title}` });
      continue;
    }
    const saved = row?.body as SongEdit | undefined;
    const body = saved
      ? {
          ...saved,
          cover: saved.cover || coverFor(saved.spotifyId || song.spotifyId) || "",
          appleUrl: saved.appleUrl || appleMusicFor(saved.spotifyId || song.spotifyId) || "",
          bandcampUrl: saved.bandcampUrl || "",
        }
      : songEdit(song);
    songs.push({
      id,
      slug: song.spotifyId,
      seeded: true,
      href: "/song-of-the-day",
      custom: Boolean(row),
      body,
    });
  }
  const customSongRows = [...map.values()].filter((row) => row.kind === "song" && !row.seeded && !isDeleted(row));
  const customSongs = await Promise.all(
    customSongRows.map(async (row) => {
      const edit = row.body as SongEdit;
      let cover = edit.cover || coverFor(edit.spotifyId) || "";
      let appleUrl = edit.appleUrl || appleMusicFor(edit.spotifyId) || "";
      const needCover = Boolean(!cover && edit.spotifyId);
      const needApple = Boolean(!appleUrl && edit.spotifyId && edit.artist && edit.title);
      if (needCover || needApple) {
        const [resolvedCover, resolvedApple] = await Promise.all([
          needCover ? fetchSpotifyCover(edit.kind || "track", edit.spotifyId) : Promise.resolve(null),
          needApple
            ? fetchAppleMusicUrl({
                kind: edit.kind || "track",
                artist: edit.artist,
                title: edit.title,
                spotifyId: edit.spotifyId,
              })
            : Promise.resolve(null),
        ]);
        let changed = false;
        if (resolvedCover) {
          cover = resolvedCover;
          row.body = { ...row.body, cover };
          changed = true;
        }
        if (resolvedApple) {
          appleUrl = resolvedApple;
          row.body = { ...row.body, appleUrl };
          changed = true;
        }
        if (changed) {
          await saveDoc({ ...row, body: row.body }).catch(() => undefined);
        }
      }
      return {
        id: row.id,
        slug: row.slug,
        seeded: false,
        href: "/song-of-the-day",
        custom: true,
        body: { ...edit, cover, appleUrl, bandcampUrl: edit.bandcampUrl || "" },
      };
    }),
  );
  songs.push(...customSongs);

  const listicles: {
    id: string;
    slug: string;
    seeded: boolean;
    href: string;
    custom: boolean;
    body: ListicleEdit;
  }[] = [];
  for (const piece of LISTICLES) {
    const id = `listicle:${piece.slug}`;
    const row = map.get(id);
    if (isDeleted(row)) {
      trash.push({ id, kind: "listicle", slug: piece.slug, title: piece.title });
      continue;
    }
    const saved = row?.body as ListicleEdit | undefined;
    const savedTracks = normalizePlaylistTracks(saved?.tracks);
    const savedSpotifyId = saved?.spotifyId || spotifyPlaylistFrom(saved?.spotifyUrl)?.id || piece.id;
    listicles.push({
      id,
      slug: piece.slug,
      seeded: true,
      href: piece.path,
      custom: Boolean(row),
      body: {
        title: saved?.title || piece.title,
        dek: saved?.dek || piece.dek,
        pull: saved?.pull ?? piece.pull,
        paragraphs: saved?.paragraphs?.length ? saved.paragraphs : piece.paragraphs,
        date: cleanDate(saved?.date, piece.date),
        stamp: saved?.stamp || piece.stamp,
        subtitle: saved?.subtitle || piece.subtitle,
        spotifyUrl: saved?.spotifyUrl || piece.url,
        spotifyId: savedSpotifyId,
        appleUrl: saved?.appleUrl || "",
        cover: saved?.cover || piece.cover || (piece.tracks[0] ? coverFromUri(piece.tracks[0].uri) ?? "" : ""),
        trackCount:
          typeof saved?.trackCount === "number" && saved.trackCount > 0
            ? saved.trackCount
            : savedTracks.length || piece.trackCount,
        tracks: savedTracks.length ? savedTracks : savedSpotifyId === piece.id ? piece.tracks : [],
        keyTracks: Array.isArray(saved?.keyTracks) ? saved.keyTracks : piece.keyTracks ?? [],
      },
    });
  }
  const customListicleRows = [...map.values()].filter((row) => row.kind === "listicle" && !row.seeded && !isDeleted(row));
  const customListicles = await Promise.all(
    customListicleRows.map(async (row) => {
      const edit = row.body as ListicleEdit;
      const spotifyId = edit.spotifyId || spotifyPlaylistFrom(edit.spotifyUrl)?.id || "";
      let cover = edit.cover || "";
      let tracks = normalizePlaylistTracks(edit.tracks);
      let trackCount =
        typeof edit.trackCount === "number" && edit.trackCount > 0 ? edit.trackCount : tracks.length;
      let changed = false;
      if (!tracks.length && spotifyId) {
        const synced = await fetchSpotifyPlaylistTracks(spotifyId);
        if (synced?.tracks.length) {
          tracks = synced.tracks;
          if (!trackCount) trackCount = synced.tracks.length;
          if (!cover && synced.cover) cover = synced.cover;
          row.body = { ...row.body, tracks, trackCount, ...(cover ? { cover } : {}) };
          changed = true;
        }
      }
      if (!cover && spotifyId) {
        cover = (await fetchSpotifyCover("playlist", spotifyId)) ?? "";
        if (cover) {
          row.body = { ...row.body, cover };
          changed = true;
        }
      }
      if (changed) {
        await saveDoc({ ...row, body: row.body }).catch(() => undefined);
      }
      return {
        id: row.id,
        slug: row.slug,
        seeded: false,
        href: `/listicles/${row.slug}`,
        custom: true,
        body: {
          ...edit,
          spotifyId,
          cover,
          trackCount,
          tracks,
          keyTracks: Array.isArray(edit.keyTracks) ? edit.keyTracks : [],
          appleUrl: edit.appleUrl || "",
        },
      };
    }),
  );
  listicles.unshift(...customListicles);

  const playlists: {
    id: string;
    slug: string;
    seeded: boolean;
    href: string;
    custom: boolean;
    body: PlaylistEdit;
  }[] = [];
  for (const piece of PLAYLIST_PIECES) {
    const id = `playlist:${piece.slug}`;
    const row = map.get(id);
    if (isDeleted(row)) {
      trash.push({ id, kind: "playlist", slug: piece.slug, title: piece.title });
      continue;
    }
    const saved = row?.body as PlaylistEdit | undefined;
    const base = playlistEdit(piece);
    const savedTracks = normalizePlaylistTracks(saved?.tracks);
    const savedSpotifyId = saved?.spotifyId || spotifyPlaylistFrom(saved?.spotifyUrl)?.id || base.spotifyId;
    const body: PlaylistEdit = saved
      ? {
          ...base,
          ...saved,
          paragraphs: saved.paragraphs?.length ? saved.paragraphs : base.paragraphs,
          cover: saved.cover || base.cover,
          appleUrl: saved.appleUrl || "",
          status: saved.status === "draft" ? "draft" : "published",
          tracks: savedTracks.length ? savedTracks : savedSpotifyId === base.spotifyId ? base.tracks : [],
          keyTracks: Array.isArray(saved.keyTracks) ? saved.keyTracks : base.keyTracks ?? [],
        }
      : base;
    playlists.push({
      id,
      slug: piece.slug,
      seeded: true,
      href: piece.path,
      custom: Boolean(row),
      body,
    });
  }
  const customPlaylistRows = [...map.values()].filter((row) => row.kind === "playlist" && !row.seeded && !isDeleted(row));
  const customPlaylists = await Promise.all(
    customPlaylistRows.map(async (row) => {
      const edit = row.body as PlaylistEdit;
      const spotifyId = edit.spotifyId || spotifyPlaylistFrom(edit.spotifyUrl)?.id || "";
      let cover = edit.cover || "";
      let tracks = normalizePlaylistTracks(edit.tracks);
      let trackCount =
        typeof edit.trackCount === "number" && edit.trackCount > 0 ? edit.trackCount : tracks.length;
      let changed = false;
      if (!tracks.length && spotifyId) {
        const synced = await fetchSpotifyPlaylistTracks(spotifyId);
        if (synced?.tracks.length) {
          tracks = synced.tracks;
          if (!trackCount) trackCount = synced.tracks.length;
          if (!cover && synced.cover) cover = synced.cover;
          row.body = { ...row.body, tracks, trackCount, ...(cover ? { cover } : {}) };
          changed = true;
        }
      }
      if (!cover && spotifyId) {
        cover = (await fetchSpotifyCover("playlist", spotifyId)) ?? "";
        if (cover) {
          row.body = { ...row.body, cover };
          changed = true;
        }
      }
      if (changed) {
        await saveDoc({ ...row, body: row.body }).catch(() => undefined);
      }
      return {
        id: row.id,
        slug: row.slug,
        seeded: false,
        href: `/playlists/${row.slug}`,
        custom: true,
        body: {
          ...edit,
          spotifyId,
          cover,
          trackCount,
          tracks,
          keyTracks: Array.isArray(edit.keyTracks) ? edit.keyTracks : [],
          appleUrl: edit.appleUrl || "",
          status: edit.status === "draft" ? ("draft" as const) : ("published" as const),
        },
      };
    }),
  );
  playlists.unshift(...customPlaylists);
  const savedSettings = map.get("settings");
  const rawSettings = savedSettings?.body as Record<string, unknown> | undefined;
  const aboutPull = (map.get("about")?.body as AboutEdit | undefined)?.pull;
  const settings = {
    id: "settings",
    slug: "settings",
    seeded: true,
    href: "/",
    custom: map.has("settings"),
    body: {
      ...settingsForm(
        resolveSiteSettings(savedSettings ? (savedSettings.body as SiteSettingsInput) : null, aboutPull),
      ),
      bannerTarget: typeof rawSettings?.bannerTarget === "string" ? rawSettings.bannerTarget : "",
      bannerLabel: typeof rawSettings?.bannerLabel === "string" ? rawSettings.bannerLabel : "",
      bannerText: typeof rawSettings?.bannerText === "string" ? rawSettings.bannerText : "",
    },
  };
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
  const savedLead = map.get("lead")?.body?.target;
  const lead = {
    id: "lead",
    slug: "lead",
    seeded: true,
    href: "/",
    custom: map.has("lead"),
    body: {
      title: "Homepage lead",
      target:
        typeof savedLead === "string" && /^(post|listicle|playlist):[a-z0-9-]{1,80}$/.test(savedLead) ? savedLead : DEFAULT_LEAD,
    },
  };
  const storedVideos = map.get("videos")?.body.items;
  const videos = {
    id: "videos",
    slug: "videos",
    seeded: true,
    href: "/videos",
    custom: map.has("videos"),
    body: {
      title: "Videos",
      items: Array.isArray(storedVideos) && storedVideos.length ? storedVideos : seedVideos(),
    },
  };
  const storedFavorites = map.get("favorites")?.body.items;
  const favorites = {
    id: "favorites",
    slug: "favorites",
    seeded: true,
    href: "/",
    custom: map.has("favorites"),
    body: {
      title: "House favorites",
      items: Array.isArray(storedFavorites) && storedFavorites.length ? storedFavorites : seedFavorites(),
    },
  };
  return { posts, songs, listicles, playlists, about, pinned, lead, settings, videos, favorites, trash };
}

/* -------------------------------------------------------------------------- */
/* Cross-linking helpers (artist, tag, playlist, listicle & SOTD connections) */
/* -------------------------------------------------------------------------- */

export type ContentLink = {
  kind: "post" | "playlist" | "listicle" | "song";
  label: string;
  title: string;
  href: string;
  meta: string;
};

function normText(value: string | undefined | null): string {
  return (value ?? "").trim().toLowerCase().replace(/[^a-z0-9]+/g, " ");
}

function artistMatches(candidate: string | undefined, targetNorm: string): boolean {
  if (!targetNorm || !candidate) return false;
  const norm = normText(candidate);
  return norm === targetNorm || norm.includes(targetNorm) || targetNorm.includes(norm);
}

/**
 * Returns every published post, playlist (including playlists embedded inside
 * posts), listicle, and Song of the Day entry that features the given artist.
 */
export async function publishedConnectionsForArtist(artist: string): Promise<{
  posts: Post[];
  playlists: CatalogPiece[];
  listicles: CatalogPiece[];
  songs: { song: Song; pinDate: string }[];
}> {
  const target = normText(artist);
  if (!target) return { posts: [], playlists: [], listicles: [], songs: [] };

  const [posts, playlists, postPlaylists, listicles, songs] = await Promise.all([
    publishedPosts(),
    publishedPlaylists(),
    publishedPostPlaylists(),
    publishedListicles(),
    publishedAllSongs(),
  ]);

  const allPlaylists = [...playlists, ...postPlaylists];

  return {
    posts: posts.filter((post) => artistMatches(post.artist, target)),
    playlists: allPlaylists.filter((piece) => piece.tracks.some((track) => artistMatches(track.artist, target))),
    listicles: listicles.filter((piece) => piece.tracks.some((track) => artistMatches(track.artist, target))),
    songs: songs.filter((entry) => artistMatches(entry.song.artist, target)),
  };
}

/**
 * Returns related posts (by artist or shared tags) plus playlists (including
 * playlists embedded inside posts), listicles, and Song of the Day appearances
 * for a given post.
 */
export async function publishedRelatedForPost(post: Post, limit = 4): Promise<{
  posts: Post[];
  alsoIn: ContentLink[];
}> {
  const targetArtist = normText(post.artist);
  const tagSet = new Set(post.tags.map((tag) => normText(tag)).filter(Boolean));

  const [allPosts, playlists, postPlaylists, listicles, songs] = await Promise.all([
    publishedPosts(),
    publishedPlaylists(),
    publishedPostPlaylists(),
    publishedListicles(),
    publishedAllSongs(),
  ]);

  const allPlaylists = [...playlists, ...postPlaylists].filter((piece) => piece.key !== `post:${post.slug}`);

  const scoredPosts = allPosts
    .filter((candidate) => candidate.slug !== post.slug)
    .map((candidate) => {
      let score = 0;
      if (targetArtist && artistMatches(candidate.artist, targetArtist)) score += 10;
      for (const tag of candidate.tags) {
        if (tagSet.has(normText(tag))) score += 2;
      }
      if (candidate.category === post.category) score += 1;
      return { post: candidate, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => (b.score !== a.score ? b.score - a.score : a.post.date < b.post.date ? 1 : -1))
    .slice(0, limit)
    .map((item) => item.post);

  const alsoIn: ContentLink[] = [];
  if (targetArtist) {
    for (const piece of listicles) {
      if (piece.tracks.some((track) => artistMatches(track.artist, targetArtist))) {
        alsoIn.push({
          kind: "listicle",
          label: "Best Of",
          title: piece.title,
          href: piece.path,
          meta: piece.subtitle,
        });
      }
    }
    for (const piece of allPlaylists) {
      if (piece.tracks.some((track) => artistMatches(track.artist, targetArtist))) {
        alsoIn.push({
          kind: "playlist",
          label: piece.stamp || "Playlist",
          title: piece.title,
          href: piece.path,
          meta: `${piece.trackCount} tracks`,
        });
      }
    }
    const matchingSong = songs.find((entry) => artistMatches(entry.song.artist, targetArtist));
    if (matchingSong) {
      alsoIn.push({
        kind: "song",
        label: "Song of the Day",
        title: `“${matchingSong.song.title}”`,
        href: "/song-of-the-day",
        meta: matchingSong.song.artist,
      });
    }
  }

  return { posts: scoredPosts, alsoIn: alsoIn.slice(0, limit) };
}

/**
 * Given a Song of the Day artist + title, returns cross-links to any reviews,
 * playlists (including playlists embedded inside posts), or listicles where
 * that artist or track appears.
 */
export async function publishedAppearancesForSong(artist: string, title?: string): Promise<ContentLink[]> {
  const targetArtist = normText(artist);
  const targetTitle = normText(title);
  if (!targetArtist) return [];

  const [posts, playlists, postPlaylists, listicles] = await Promise.all([
    publishedPosts(),
    publishedPlaylists(),
    publishedPostPlaylists(),
    publishedListicles(),
  ]);

  const allPlaylists = [...playlists, ...postPlaylists];

  const links: ContentLink[] = [];
  for (const post of posts) {
    if (artistMatches(post.artist, targetArtist)) {
      links.push({
        kind: "post",
        label: post.category === "live" ? "Live Review" : "Writing",
        title: post.title,
        href: `/reviews/${post.slug}`,
        meta: post.date,
      });
    }
  }
  for (const piece of listicles) {
    const hasMatch = piece.tracks.some(
      (track) =>
        artistMatches(track.artist, targetArtist) && (!targetTitle || normText(track.title) === targetTitle),
    );
    if (hasMatch || piece.tracks.some((track) => artistMatches(track.artist, targetArtist))) {
      links.push({
        kind: "listicle",
        label: "Best Of",
        title: piece.title,
        href: piece.path,
        meta: piece.subtitle,
      });
    }
  }
  for (const piece of allPlaylists) {
    const hasMatch = piece.tracks.some(
      (track) =>
        artistMatches(track.artist, targetArtist) && (!targetTitle || normText(track.title) === targetTitle),
    );
    if (hasMatch || piece.tracks.some((track) => artistMatches(track.artist, targetArtist))) {
      links.push({
        kind: "playlist",
        label: piece.stamp || "Playlist",
        title: piece.title,
        href: piece.path,
        meta: `${piece.trackCount} tracks`,
      });
    }
  }
  return links;
}
