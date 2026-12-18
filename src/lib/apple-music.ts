import "server-only";
import bakedMap from "@/data/apple-music.json";
import { appleLinkFrom, parseEmbed } from "./embeds";

const SPOTIFY_ID = /^[A-Za-z0-9]{10,40}$/;
const MAX_CACHE_ENTRIES = 500;
const FETCH_TIMEOUT_MS = 3500;

const BAKED = bakedMap as Record<string, string>;

type AppleCache = {
  resolved: Map<string, string | null>;
  inflight: Map<string, Promise<string | null>>;
};

const store = globalThis as unknown as { appleMusicCache?: AppleCache };

function cache(): AppleCache {
  return (store.appleMusicCache ??= {
    resolved: new Map<string, string | null>(),
    inflight: new Map<string, Promise<string | null>>(),
  });
}

function remember(key: string, url: string | null) {
  const { resolved } = cache();
  if (resolved.size >= MAX_CACHE_ENTRIES) {
    const oldest = resolved.keys().next().value;
    if (oldest) resolved.delete(oldest);
  }
  resolved.set(key, url);
}

function cleanMatchText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s*[\(\[]\s*(?:feat\.?|ft\.?|with|deluxe|bonus|remaster(?:ed)?|single|ep)\b[^\)\]]*[\)\]]/gi, "")
    .replace(/\s+-\s+(?:single|ep)\s*$/i, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokensOf(value: string) {
  return cleanMatchText(value)
    .split(" ")
    .filter((token) => token.length > 0);
}

function partMatches(expected: string, actual: string) {
  const a = cleanMatchText(expected);
  const b = cleanMatchText(actual);
  if (!a || !b) return false;
  if (a === b) return true;
  if (a.length >= 4 && b.length >= 4 && (a.includes(b) || b.includes(a))) return true;
  const expectedTokens = tokensOf(a);
  const actualSet = new Set(tokensOf(b));
  if (!expectedTokens.length) return false;
  const hits = expectedTokens.filter((token) => actualSet.has(token)).length;
  return hits / expectedTokens.length >= 0.8;
}

type ItunesResult = {
  artistName?: unknown;
  trackName?: unknown;
  collectionName?: unknown;
  trackViewUrl?: unknown;
  collectionViewUrl?: unknown;
};

/**
 * Returns a statically baked Apple Music URL for a known Spotify track or album ID.
 */
export function appleMusicFor(spotifyId?: string | null): string | null {
  if (!spotifyId) return null;
  const raw = BAKED[spotifyId];
  return raw && appleLinkFrom(raw, ["track", "album"]) ? raw : null;
}

/**
 * Resolves a matching Apple Music track or album URL using the baked table first
 * and Apple's public iTunes Search API as a fallback.
 */
export async function fetchAppleMusicUrl(input: {
  kind: "track" | "album";
  artist: string;
  title: string;
  spotifyId?: string;
}): Promise<string | null> {
  if (input.spotifyId && SPOTIFY_ID.test(input.spotifyId)) {
    const baked = appleMusicFor(input.spotifyId);
    if (baked) return baked;
  }

  const artist = input.artist.trim();
  const title = input.title.trim();
  if (!artist || !title) return null;

  const key = `${input.kind}:${cleanMatchText(artist)}::${cleanMatchText(title)}`;
  const { resolved, inflight } = cache();
  if (resolved.has(key)) return resolved.get(key) ?? null;

  const existing = inflight.get(key);
  if (existing) return existing;

  const request = (async () => {
    try {
      const entity = input.kind === "album" ? "album" : "song";
      const term = `${artist} ${title}`.slice(0, 180);
      const endpoint = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&country=US&media=music&entity=${entity}&limit=8`;
      const response = await fetch(endpoint, {
        headers: { accept: "application/json" },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        cache: "no-store",
      });
      if (!response.ok) return null;
      const data = (await response.json()) as { results?: ItunesResult[] };
      const results = Array.isArray(data.results) ? data.results : [];

      for (const item of results) {
        const candidateArtist = typeof item.artistName === "string" ? item.artistName : "";
        const candidateTitle =
          input.kind === "album"
            ? typeof item.collectionName === "string"
              ? item.collectionName
              : ""
            : typeof item.trackName === "string"
              ? item.trackName
              : "";
        if (!partMatches(artist, candidateArtist) || !partMatches(title, candidateTitle)) {
          continue;
        }
        const rawUrl =
          input.kind === "album"
            ? typeof item.collectionViewUrl === "string"
              ? item.collectionViewUrl
              : ""
            : typeof item.trackViewUrl === "string"
              ? item.trackViewUrl
              : "";
        if (!rawUrl) continue;
        const parsed = parseEmbed(rawUrl);
        if (!("error" in parsed) && parsed.service === "apple" && parsed.kind === input.kind) {
          remember(key, parsed.open);
          return parsed.open;
        }
      }

      remember(key, null);
      return null;
    } catch {
      return null;
    } finally {
      inflight.delete(key);
    }
  })();

  inflight.set(key, request);
  return request;
}
