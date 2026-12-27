import "server-only";
import { trackHref, type CatalogTrack } from "./tracks";

const SPOTIFY_ID = /^[A-Za-z0-9]{10,40}$/;
const FETCH_TIMEOUT_MS = 6000;
const ITUNES_TIMEOUT_MS = 2500;
const ITUNES_CONCURRENCY = 6;
const MAX_CACHE_ENTRIES = 200;
const POSITIVE_TTL_MS = 6 * 60 * 60 * 1000;
const NEGATIVE_TTL_MS = 10 * 60 * 1000;
const MAX_TRACKS = 300;

export type SyncedPlaylist = {
  tracks: CatalogTrack[];
  cover: string | null;
  title: string | null;
};

type CacheEntry = { data: SyncedPlaylist | null; expiresAt: number };

type PlaylistCache = {
  resolved: Map<string, CacheEntry>;
  inflight: Map<string, Promise<SyncedPlaylist | null>>;
};

const store = globalThis as unknown as { spotifyPlaylistCache?: PlaylistCache };

function cache(): PlaylistCache {
  return (store.spotifyPlaylistCache ??= {
    resolved: new Map<string, CacheEntry>(),
    inflight: new Map<string, Promise<SyncedPlaylist | null>>(),
  });
}

function cleanSpaces(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/\u0000/g, "")
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function validHttpsUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const raw = value.trim();
  if (!raw || raw.length > 500) return null;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password) return null;
  return url.toString();
}

function toSpotifyUri(rawUri: unknown, rawId?: unknown): string | null {
  if (typeof rawUri === "string") {
    const uriMatch = /^spotify:track:([A-Za-z0-9]{10,40})$/.exec(rawUri.trim());
    if (uriMatch) return `spotify:track:${uriMatch[1]}`;
    const urlMatch = /open\.spotify\.com\/track\/([A-Za-z0-9]{10,40})/.exec(rawUri.trim());
    if (urlMatch) return `spotify:track:${urlMatch[1]}`;
  }
  if (typeof rawId === "string" && SPOTIFY_ID.test(rawId.trim())) {
    return `spotify:track:${rawId.trim()}`;
  }
  return null;
}

function validDurationMs(value: unknown): number | undefined {
  if (typeof value !== "number" || !Number.isFinite(value)) return undefined;
  const rounded = Math.round(value);
  return rounded > 0 && rounded < 7_200_000 ? rounded : undefined;
}

function normMatch(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

async function lookupItunesAlbum(artist: string, title: string): Promise<string> {
  const primaryArtist = artist.split(",")[0]?.trim() || artist;
  const term = `${primaryArtist} ${title}`.trim();
  if (!term) return "";
  try {
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=song&limit=3`;
    const res = await fetch(url, {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(ITUNES_TIMEOUT_MS),
      cache: "no-store",
    });
    if (!res.ok) return "";
    const data = (await res.json()) as {
      results?: { artistName?: string; trackName?: string; collectionName?: string }[];
    };
    const results = data.results ?? [];
    if (results.length === 0) return "";

    const targetArtist = normMatch(primaryArtist);
    const targetTitle = normMatch(title);

    const exact = results.find((r) => {
      const a = normMatch(r.artistName ?? "");
      const t = normMatch(r.trackName ?? "");
      return (a === targetArtist || a.includes(targetArtist) || targetArtist.includes(a)) && t === targetTitle;
    });

    const pick = exact ?? results[0];
    const rawAlbum = cleanSpaces(pick?.collectionName, 160);
    if (!rawAlbum) return "";
    return rawAlbum.replace(/\s*-\s*(Single|EP)$/i, "").trim();
  } catch {
    return "";
  }
}

async function backfillAlbumsFromItunes(tracks: CatalogTrack[]): Promise<CatalogTrack[]> {
  const missingIndices = tracks
    .map((track, idx) => (!track.album && track.artist && track.title ? idx : -1))
    .filter((idx) => idx >= 0);

  if (missingIndices.length === 0) return tracks;

  const updated = [...tracks];
  for (let i = 0; i < missingIndices.length; i += ITUNES_CONCURRENCY) {
    const batch = missingIndices.slice(i, i + ITUNES_CONCURRENCY);
    await Promise.all(
      batch.map(async (idx) => {
        const track = updated[idx];
        const album = await lookupItunesAlbum(track.artist, track.title);
        if (album) {
          updated[idx] = { ...track, album };
        }
      }),
    );
  }
  return updated;
}

type RawEmbedTrack = {
  title?: unknown;
  name?: unknown;
  subtitle?: unknown;
  artists?: { name?: unknown }[];
  album?: { name?: unknown } | unknown;
  uri?: unknown;
  uid?: unknown;
  id?: unknown;
  duration?: unknown;
  duration_ms?: unknown;
};

type RawEmbedEntity = {
  title?: unknown;
  name?: unknown;
  trackList?: RawEmbedTrack[];
  coverArt?: { sources?: { url?: unknown; width?: unknown }[] };
};

function findEntityWithTracks(node: unknown, depth = 0): RawEmbedEntity | null {
  if (!node || typeof node !== "object" || depth > 8) return null;
  const record = node as Record<string, unknown>;
  if (Array.isArray(record.trackList) && record.trackList.length > 0) {
    return record as RawEmbedEntity;
  }
  for (const value of Object.values(record)) {
    if (value && typeof value === "object") {
      const found = findEntityWithTracks(value, depth + 1);
      if (found) return found;
    }
  }
  return null;
}

function pickCover(entity: RawEmbedEntity): string | null {
  const sources = entity.coverArt?.sources;
  if (!Array.isArray(sources) || sources.length === 0) return null;
  const sorted = [...sources].sort((a, b) => Number(b.width ?? 0) - Number(a.width ?? 0));
  for (const source of sorted) {
    const url = validHttpsUrl(source.url);
    if (url) return url;
  }
  return null;
}

/**
 * Extracts tracklist, cover, and title from Spotify's public embed playlist HTML
 * (`__NEXT_DATA__` payload). Pure helper exported for unit testing.
 */
export function parseEmbedPlaylistHtml(html: string): SyncedPlaylist | null {
  const match = html.match(/<script[^>]*id=["']__NEXT_DATA__["'][^>]*>([\s\S]*?)<\/script>/i);
  if (!match?.[1]) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(match[1]);
  } catch {
    return null;
  }

  const root = parsed as { props?: { pageProps?: { state?: { data?: { entity?: RawEmbedEntity } } } } };
  const entity = root?.props?.pageProps?.state?.data?.entity ?? findEntityWithTracks(parsed);
  if (!entity || !Array.isArray(entity.trackList)) return null;

  const tracks: CatalogTrack[] = [];
  for (const item of entity.trackList) {
    if (!item || typeof item !== "object") continue;
    const title = cleanSpaces(item.title ?? item.name, 160);
    const artistFromArray = Array.isArray(item.artists)
      ? item.artists.map((artist) => cleanSpaces(artist?.name, 80)).filter(Boolean).join(", ")
      : "";
    const artist = cleanSpaces(item.subtitle, 160) || artistFromArray;
    const rawAlbum =
      item.album && typeof item.album === "object"
        ? (item.album as { name?: unknown }).name
        : item.album;
    const album = cleanSpaces(rawAlbum, 160);
    const uri = toSpotifyUri(item.uri, item.id);
    if (!title || !uri) continue;
    const durationMs = validDurationMs(item.duration ?? item.duration_ms);
    tracks.push({
      rank: tracks.length + 1,
      title,
      artist: artist || "Unknown Artist",
      ...(album ? { album } : {}),
      uri,
      href: trackHref(uri),
      ...(durationMs ? { durationMs } : {}),
    });
    if (tracks.length >= MAX_TRACKS) break;
  }

  if (tracks.length === 0) return null;

  return {
    tracks,
    cover: pickCover(entity),
    title: cleanSpaces(entity.title ?? entity.name, 140) || null,
  };
}

async function fetchViaWebApi(spotifyId: string): Promise<SyncedPlaylist | null> {
  const clientId = process.env.SPOTIFY_CLIENT_ID?.trim();
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) return null;

  try {
    const auth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
    const tokenRes = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        authorization: `Basic ${auth}`,
        "content-type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      cache: "no-store",
    });
    if (!tokenRes.ok) return null;
    const tokenData = (await tokenRes.json()) as { access_token?: string };
    const token = tokenData.access_token;
    if (!token) return null;

    const metaRes = await fetch(
      `https://api.spotify.com/v1/playlists/${spotifyId}?fields=name,images,tracks(items(track(id,name,uri,duration_ms,album(name),artists(name))),next)`,
      {
        headers: { authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        cache: "no-store",
      },
    );
    if (!metaRes.ok) return null;
    type ApiTrackItem = {
      track?: {
        id?: string;
        name?: string;
        uri?: string;
        duration_ms?: number;
        album?: { name?: string };
        artists?: { name?: string }[];
      } | null;
    };
    type ApiPage = {
      items?: ApiTrackItem[];
      next?: string | null;
    };
    const meta = (await metaRes.json()) as {
      name?: string;
      images?: { url?: string }[];
      tracks?: ApiPage;
    };

    const tracks: CatalogTrack[] = [];
    const appendItems = (items: ApiTrackItem[] | undefined) => {
      for (const row of items ?? []) {
        const track = row?.track;
        if (!track) continue;
        const title = cleanSpaces(track.name, 160);
        const artist = (track.artists ?? [])
          .map((item) => cleanSpaces(item?.name, 80))
          .filter(Boolean)
          .join(", ");
        const album = cleanSpaces(track.album?.name, 160);
        const uri = toSpotifyUri(track.uri, track.id);
        if (!title || !uri) continue;
        const durationMs = validDurationMs(track.duration_ms);
        tracks.push({
          rank: tracks.length + 1,
          title,
          artist: artist || "Unknown Artist",
          ...(album ? { album } : {}),
          uri,
          href: trackHref(uri),
          ...(durationMs ? { durationMs } : {}),
        });
        if (tracks.length >= MAX_TRACKS) break;
      }
    };

    appendItems(meta.tracks?.items);
    let nextUrl = meta.tracks?.next ?? null;
    while (nextUrl && tracks.length < MAX_TRACKS) {
      const pageRes = await fetch(nextUrl, {
        headers: { authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        cache: "no-store",
      });
      if (!pageRes.ok) break;
      const page = (await pageRes.json()) as ApiPage;
      appendItems(page.items);
      nextUrl = page.next ?? null;
    }

    if (tracks.length === 0) return null;
    return {
      tracks,
      cover: validHttpsUrl(meta.images?.[0]?.url),
      title: cleanSpaces(meta.name, 140) || null,
    };
  } catch {
    return null;
  }
}

async function fetchViaEmbed(spotifyId: string): Promise<SyncedPlaylist | null> {
  try {
    const response = await fetch(`https://open.spotify.com/embed/playlist/${spotifyId}`, {
      headers: {
        accept: "text/html,application/xhtml+xml",
        "user-agent":
          "Mozilla/5.0 (compatible; NoShuffle/1.0; +https://noshuffle.net)",
      },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      cache: "no-store",
    });
    if (!response.ok) return null;
    const html = await response.text();
    const parsed = parseEmbedPlaylistHtml(html);
    if (!parsed) return null;
    const enrichedTracks = await backfillAlbumsFromItunes(parsed.tracks);
    return { ...parsed, tracks: enrichedTracks };
  } catch {
    return null;
  }
}

function remember(spotifyId: string, data: SyncedPlaylist | null) {
  const { resolved } = cache();
  if (resolved.size >= MAX_CACHE_ENTRIES) {
    const oldest = resolved.keys().next().value;
    if (oldest) resolved.delete(oldest);
  }
  const ttl = data ? POSITIVE_TTL_MS : NEGATIVE_TTL_MS;
  resolved.set(spotifyId, { data, expiresAt: Date.now() + ttl });
}

/**
 * Fetches tracklist, cover art, and title for a public Spotify playlist.
 * Uses Spotify Web API if credentials are configured, otherwise extracts from
 * Spotify's public embed page (`__NEXT_DATA__`, up to 100 tracks, zero auth)
 * and backfills missing album names from the public iTunes Search API.
 */
export async function fetchSpotifyPlaylistTracks(
  spotifyId: string,
  options?: { forceRefresh?: boolean },
): Promise<SyncedPlaylist | null> {
  if (!SPOTIFY_ID.test(spotifyId)) return null;

  const { resolved, inflight } = cache();
  if (!options?.forceRefresh) {
    const cached = resolved.get(spotifyId);
    if (cached && cached.expiresAt > Date.now()) return cached.data;
    const existing = inflight.get(spotifyId);
    if (existing) return existing;
  }

  const request = (async () => {
    try {
      const viaApi = await fetchViaWebApi(spotifyId);
      if (viaApi) {
        remember(spotifyId, viaApi);
        return viaApi;
      }
      const viaEmbed = await fetchViaEmbed(spotifyId);
      remember(spotifyId, viaEmbed);
      return viaEmbed;
    } catch {
      return null;
    } finally {
      inflight.delete(spotifyId);
    }
  })();

  inflight.set(spotifyId, request);
  return request;
}
