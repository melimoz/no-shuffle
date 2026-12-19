export type EmbedService = "spotify" | "apple";
export type EmbedKind = "track" | "album" | "playlist";

export type ParsedEmbed = {
  service: EmbedService;
  kind: EmbedKind;
  src: string;
  open: string;
  label: string;
};

const SPOTIFY_HOSTS = new Set(["open.spotify.com", "play.spotify.com"]);
const APPLE_HOSTS = new Set(["music.apple.com", "embed.music.apple.com", "geo.music.apple.com"]);
const SPOTIFY_KINDS = new Set(["track", "album", "playlist"]);
const APPLE_KINDS = new Set(["song", "album", "playlist"]);

function fail(error: string): { error: string } {
  return { error };
}

function spotifyIdOk(id: string) {
  return /^[A-Za-z0-9]{10,40}$/.test(id);
}

function appleSlug(segment: string | undefined) {
  const clean = (segment ?? "listen")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return clean || "listen";
}

function appleIdOk(kind: string, id: string) {
  if (kind === "playlist") return /^pl\.[A-Za-z0-9._-]{6,80}$/.test(id);
  return /^\d{4,18}$/.test(id);
}

export function spotifyEmbed(kind: EmbedKind, id: string) {
  return `https://open.spotify.com/embed/${kind}/${id}?utm_source=generator`;
}

export function spotifyOpen(kind: EmbedKind, id: string) {
  return `https://open.spotify.com/${kind}/${id}`;
}

export function appleEmbed(kind: "song" | "album" | "playlist", slug: string, id: string) {
  return `https://embed.music.apple.com/us/${kind}/${slug}/${id}`;
}

export function appleOpen(kind: "song" | "album" | "playlist", slug: string, id: string) {
  return `https://music.apple.com/us/${kind}/${slug}/${id}`;
}

export type ServiceLink = { embed: string; open: string; credit: string };

export function parseBandcampUrl(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const raw = input.trim();
  if (!raw || raw.length > 500) return null;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password) return null;
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  if (host !== "bandcamp.com" && !host.endsWith(".bandcamp.com")) return null;
  return url.toString();
}

export function appleLinkFrom(input: unknown, allowKinds?: EmbedKind[]): ServiceLink | null {
  if (typeof input !== "string" || !input.trim()) return null;
  const parsed = parseEmbed(input);
  if ("error" in parsed || parsed.service !== "apple") return null;
  if (allowKinds && !allowKinds.includes(parsed.kind)) return null;
  return { embed: parsed.src, open: parsed.open, credit: "Apple Music" };
}

export type Media = {
  kind: EmbedKind;
  title: string;
  spotifyId?: string;
  appleKind?: "song" | "album" | "playlist";
  appleId?: string;
  appleSlug?: string;
  appleUrl?: string;
  bandcampUrl?: string;
};

export function mediaLinks(media: Media) {
  let spotify: ServiceLink | null = null;
  if (media.spotifyId) {
    if (!/^[A-Za-z0-9]{10,40}$/.test(media.spotifyId)) {
      throw new Error("Catalog Spotify id is not usable");
    }
    spotify = {
      embed: spotifyEmbed(media.kind, media.spotifyId),
      open: spotifyOpen(media.kind, media.spotifyId),
      credit: "Spotify",
    };
  }
  const bandcamp = parseBandcampUrl(media.bandcampUrl);
  const appleBits = [media.appleKind, media.appleId, media.appleSlug].filter(Boolean);
  if (appleBits.length === 0) {
    const parsedApple = appleLinkFrom(media.appleUrl);
    return { kind: media.kind, title: media.title, spotify, apple: parsedApple, bandcamp };
  }
  if (!media.appleKind || !media.appleId || !media.appleSlug) {
    throw new Error("Catalog Apple Music link is incomplete");
  }
  const appleOk =
    media.appleKind === "playlist"
      ? /^pl\.[A-Za-z0-9._-]{6,80}$/.test(media.appleId)
      : /^\d{4,18}$/.test(media.appleId);
  if (!appleOk || !/^[a-z0-9-]{1,80}$/.test(media.appleSlug)) {
    throw new Error("Catalog Apple Music id is not usable");
  }
  const apple: ServiceLink = {
    embed: appleEmbed(media.appleKind, media.appleSlug, media.appleId),
    open: appleOpen(media.appleKind, media.appleSlug, media.appleId),
    credit: "Apple Music",
  };
  return { kind: media.kind, title: media.title, spotify, apple, bandcamp };
}

export function parseEmbed(input: string): ParsedEmbed | { error: string } {
  const raw = input.trim();
  if (!raw) return fail("Paste a link first.");
  if (raw.length > 500) return fail("That link is too long.");

  const uri = raw.match(/^spotify:(track|album|playlist):([A-Za-z0-9]{10,40})$/);
  if (uri) {
    const kind = uri[1] as EmbedKind;
    const id = uri[2];
    return {
      service: "spotify",
      kind,
      src: spotifyEmbed(kind, id),
      open: spotifyOpen(kind, id),
      label: `Spotify ${kind}`,
    };
  }

  if (/^spotify:/i.test(raw)) {
    return fail("Paste a Spotify track, album, or playlist link.");
  }

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return fail("That doesn't look like a link.");
  }
  if (url.protocol !== "https:") return fail("Only https links. No weird schemes.");
  if (url.username || url.password) return fail("Strip the login off that link and try again.");

  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  if (host === "spotify.link" || host.endsWith(".spotify.link")) {
    return fail("Open the short link first, then paste the open.spotify.com URL.");
  }

  if (SPOTIFY_HOSTS.has(host)) {
    const parts = url.pathname.split("/").filter(Boolean);
    const index = parts.findIndex((part) => SPOTIFY_KINDS.has(part));
    if (index < 0 || !parts[index + 1]) {
      return fail("Paste a Spotify track, album, or playlist link.");
    }
    const kind = parts[index] as EmbedKind;
    const id = parts[index + 1];
    if (!spotifyIdOk(id)) return fail("That Spotify id looks off.");
    return {
      service: "spotify",
      kind,
      src: spotifyEmbed(kind, id),
      open: spotifyOpen(kind, id),
      label: `Spotify ${kind}`,
    };
  }

  if (APPLE_HOSTS.has(host)) {
    const parts = url.pathname.split("/").filter(Boolean);
    const hasCountry = /^[a-z]{2}$/.test(parts[0] ?? "");
    const rest = hasCountry ? parts.slice(1) : parts;
    const kind = rest[0];
    if (!kind || !APPLE_KINDS.has(kind) || rest.length < 2) {
      return fail("Paste an Apple Music song, album, or playlist link.");
    }
    const songFromAlbum = url.searchParams.get("i");
    if ((kind === "album" || kind === "song") && songFromAlbum) {
      if (!/^\d{4,18}$/.test(songFromAlbum)) return fail("That Apple Music song id looks off.");
      const slug = appleSlug(rest[1]);
      return {
        service: "apple",
        kind: "track",
        src: appleEmbed("song", slug, songFromAlbum),
        open: appleOpen("song", slug, songFromAlbum),
        label: "Apple Music song",
      };
    }
    const id = rest[rest.length - 1];
    const name = rest.length >= 3 ? rest[rest.length - 2] : rest[1];
    if (!appleIdOk(kind, id)) return fail("That Apple Music id looks off.");
    const slug = appleSlug(name);
    const appleKind = kind as "song" | "album" | "playlist";
    const embedKind: EmbedKind = appleKind === "song" ? "track" : appleKind;
    return {
      service: "apple",
      kind: embedKind,
      src: appleEmbed(appleKind, slug, id),
      open: appleOpen(appleKind, slug, id),
      label: `Apple Music ${appleKind}`,
    };
  }

  return fail("Paste a Spotify or Apple Music link.");
}
