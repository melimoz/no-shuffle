import { YEAR_SO_FAR } from "./content";

export type HouseFavorite = {
  title: string;
  artist: string;
  note: string;
  href: string;
  spotifyUrl: string;
  cover: string;
};

const MAX_FAVORITES = 12;

function cleanText(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/\u0000/g, "").trim().slice(0, max);
}

function validHttps(value: string, max: number) {
  if (!value) return "";
  if (value.length > max) return null;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password) return null;
  return url.toString();
}

function validHref(value: string) {
  if (!value) return "";
  if (value.length > 300 || /[\s<>"']/.test(value)) return null;
  if (value.startsWith("/")) {
    if (value.startsWith("//")) return null;
    return value;
  }
  return validHttps(value, 300);
}

export function seedFavorites(): HouseFavorite[] {
  return YEAR_SO_FAR.map((item) => ({
    title: item.title,
    artist: item.artist,
    note: item.note,
    href: item.href,
    spotifyUrl: "",
    cover: "",
  }));
}

export function normalizeFavoriteItems(
  input: unknown,
): { items: HouseFavorite[] } | { error: string } {
  if (!Array.isArray(input)) return { error: "House favorites need to be a list." };
  if (input.length > MAX_FAVORITES) {
    return { error: `Keep House favorites to ${MAX_FAVORITES} items or fewer.` };
  }
  const items: HouseFavorite[] = [];
  for (let index = 0; index < input.length; index += 1) {
    const raw = input[index];
    if (!raw || typeof raw !== "object") {
      return { error: `Item ${index + 1} is not readable.` };
    }
    const row = raw as Record<string, unknown>;
    const title = cleanText(row.title, 120);
    const artist = cleanText(row.artist, 80);
    const note = cleanText(row.note, 240);
    const rawSpotify = cleanText(row.spotifyUrl, 300);
    const rawHref = cleanText(row.href, 300);
    const rawCover = cleanText(row.cover, 500);

    if (!title && !artist && !note && !rawHref && !rawSpotify && !rawCover) continue;
    if (!title) return { error: `Item ${index + 1} needs a title.` };

    const spotifyUrl = validHttps(rawSpotify, 300);
    if (spotifyUrl === null) {
      return { error: `Item ${index + 1} needs an https Spotify link.` };
    }

    const cover = validHttps(rawCover, 500);
    if (cover === null) {
      return { error: `Item ${index + 1} needs an https artwork URL.` };
    }

    const hrefCandidate = rawHref || spotifyUrl || "/song-of-the-day";
    const href = validHref(hrefCandidate);
    if (href === null) {
      return { error: `Item ${index + 1} link has to start with / or https://.` };
    }

    items.push({ title, artist, note, href, spotifyUrl, cover });
  }
  return { items };
}
