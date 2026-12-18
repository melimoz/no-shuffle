export type Lyric = {
  id: string;
  lyric: string;
  artist: string;
  song: string;
  year: string;
  listenUrl: string;
  pinned: boolean;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};

export type LyricInput = {
  lyric: string;
  artist: string;
  song: string;
  year: string;
  listenUrl: string;
  pinned: boolean;
  active: boolean;
};

const LISTEN_HOSTS = new Set([
  "open.spotify.com",
  "spotify.com",
  "www.spotify.com",
  "music.youtube.com",
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
]);

function clip(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/\u0000/g, "").trim().slice(0, max);
}

export function cleanListenUrl(value: unknown) {
  const raw = clip(value, 400);
  if (!raw) return "";
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password) return null;
  if (!LISTEN_HOSTS.has(url.hostname.toLowerCase())) return null;
  return url.toString();
}

export function parseLyricInput(input: unknown): { value: LyricInput } | { error: string } {
  const body = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  const lyric = clip(body.lyric, 320).replace(/\r\n/g, "\n");
  if (!lyric) return { error: "The line needs a few words." };
  if (lyric.split("\n").length > 3) return { error: "Keep the line to three rows." };
  const artist = clip(body.artist, 80);
  const song = clip(body.song, 120);
  if (!artist || !song) return { error: "Artist and song keep the credit honest." };
  const year = clip(body.year, 4);
  if (year && !/^\d{4}$/.test(year)) return { error: "Year should be four digits, or blank." };
  const listenUrl = cleanListenUrl(body.listenUrl);
  if (listenUrl === null) return { error: "The listen link has to be an https Spotify or YouTube URL." };
  return {
    value: {
      lyric,
      artist,
      song,
      year,
      listenUrl,
      pinned: body.pinned === true,
      active: body.active !== false,
    },
  };
}

export function lyricCredit(entry: Pick<Lyric, "artist" | "song" | "year">) {
  const title = `${entry.artist} - “${entry.song}”`;
  return entry.year ? `${title} (${entry.year})` : title;
}

export function lyricForDay(entries: Lyric[], day: number) {
  const active = entries.filter((entry) => entry.active);
  if (!active.length) return null;
  const pinned = active
    .filter((entry) => entry.pinned)
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : a.updatedAt > b.updatedAt ? -1 : 0));
  if (pinned.length) return pinned[0];
  const ordered = [...active].sort((a, b) => {
    if (a.createdAt !== b.createdAt) return a.createdAt < b.createdAt ? -1 : 1;
    return a.id < b.id ? -1 : 1;
  });
  const index = ((day % ordered.length) + ordered.length) % ordered.length;
  return ordered[index] ?? null;
}
