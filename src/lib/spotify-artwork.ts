import "server-only";
import { coverFor } from "./artwork";

const SPOTIFY_ID = /^[A-Za-z0-9]{10,40}$/;
const MAX_CACHE_ENTRIES = 500;
const FETCH_TIMEOUT_MS = 4000;

type ArtworkCache = {
  resolved: Map<string, string>;
  inflight: Map<string, Promise<string | null>>;
};

const store = globalThis as unknown as { spotifyArtworkCache?: ArtworkCache };

function cache(): ArtworkCache {
  return (store.spotifyArtworkCache ??= {
    resolved: new Map<string, string>(),
    inflight: new Map<string, Promise<string | null>>(),
  });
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

function remember(key: string, url: string) {
  const { resolved } = cache();
  if (resolved.size >= MAX_CACHE_ENTRIES) {
    const oldest = resolved.keys().next().value;
    if (oldest) resolved.delete(oldest);
  }
  resolved.set(key, url);
}

/**
 * Resolves cover artwork for a Spotify track, album, or playlist using the static
 * artwork table first and Spotify's public oEmbed endpoint as a fallback.
 */
export async function fetchSpotifyCover(
  kind: "track" | "album" | "playlist",
  spotifyId: string,
): Promise<string | null> {
  if ((kind !== "track" && kind !== "album" && kind !== "playlist") || !SPOTIFY_ID.test(spotifyId)) return null;

  const baked = coverFor(spotifyId);
  if (baked) return baked;

  const key = `${kind}:${spotifyId}`;
  const { resolved, inflight } = cache();
  const cached = resolved.get(key);
  if (cached) return cached;

  const existing = inflight.get(key);
  if (existing) return existing;

  const request = (async () => {
    try {
      const target = `https://open.spotify.com/${kind}/${spotifyId}`;
      const endpoint = `https://open.spotify.com/oembed?url=${encodeURIComponent(target)}`;
      const response = await fetch(endpoint, {
        headers: { accept: "application/json" },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        cache: "no-store",
      });
      if (!response.ok) return null;
      const data = (await response.json()) as { thumbnail_url?: unknown };
      const cover = validHttpsUrl(data.thumbnail_url);
      if (cover) remember(key, cover);
      return cover;
    } catch {
      return null;
    } finally {
      inflight.delete(key);
    }
  })();

  inflight.set(key, request);
  return request;
}
