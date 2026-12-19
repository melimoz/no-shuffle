import "server-only";

export type ArtistPhoto = {
  src: string;
  credit: string;
  license: string;
  licenseUrl: string;
  page: string;
  source: "Wikimedia Commons" | "Openverse";
};

const USER_AGENT = "NoShuffle/1.0 (https://noshuffle.net; music editorial)";
const FETCH_TIMEOUT_MS = 4500;
const MAX_CACHE_ENTRIES = 300;
const NEGATIVE_TTL_MS = 30 * 60 * 1000;
const POSITIVE_TTL_MS = 24 * 60 * 60 * 1000;

type CacheEntry = { photos: ArtistPhoto[]; expiresAt: number };

type PhotoCache = {
  resolved: Map<string, CacheEntry>;
  inflight: Map<string, Promise<ArtistPhoto[]>>;
};

const store = globalThis as unknown as { artistPhotoCache?: PhotoCache };

function cache(): PhotoCache {
  return (store.artistPhotoCache ??= {
    resolved: new Map<string, CacheEntry>(),
    inflight: new Map<string, Promise<ArtistPhoto[]>>(),
  });
}

const MUSIC_TERMS =
  /\b(musician|band|singer|songwriter|music|rock|indie|pop|folk|punk|rapper|hip[- ]hop|album|record|guitarist|vocalist|bassist|drummer|duo|trio|quartet|quintet|ensemble|orchestra|electronic|composer|performer|dj|artist|recording|shoegaze|post-punk|synth|americana|country|jazz|soul|r&b|metal|hardcore|emo|alternative)\b/i;

const SKIP_FILENAME =
  /\b(logo|icon|flag|map|signature|autograph|vinyl|album[ _-]?cover|poster|flyer|ticket|stub|setlist|diagram|chart|coat[ _-]?of[ _-]?arms|wordmark|emblem)\b/i;

const ACCEPTED_LICENSE = /^(cc[\s-]?by(?:[\s-]?sa)?(?:\s+\d\.\d(?:\s+\w+)?)?|cc0(?:\s+\d\.\d)?|public\s+domain|pd(?:[\s-].*)?)$/i;
const REJECTED_LICENSE = /(non-free|fair\s*use|copyrighted|all\s*rights\s*reserved|\bnc\b|\bnd\b)/i;

function validHttpsUrl(value: unknown): string {
  if (typeof value !== "string") return "";
  const raw = value.trim();
  if (!raw || raw.length > 500) return "";
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return "";
  }
  if (url.protocol !== "https:" || url.username || url.password) return "";
  return url.toString();
}

function stripHtml(value: unknown, max = 120): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0*39;/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function normalizeTokens(value: string): string[] {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter((token) => token.length >= 2);
}

function matchesArtist(artist: string, haystack: string): boolean {
  const tokens = normalizeTokens(artist);
  if (!tokens.length) return false;
  const hay = normalizeTokens(haystack).join(" ");
  if (!hay) return false;
  const phrase = tokens.join(" ");
  if (hay.includes(phrase)) return true;
  if (tokens.length >= 2) {
    return tokens.every((token) => hay.includes(token));
  }
  return false;
}

function licenseOk(shortName: string, usageTerms = ""): boolean {
  const combined = `${shortName} ${usageTerms}`.trim();
  if (!combined || REJECTED_LICENSE.test(combined)) return false;
  if (ACCEPTED_LICENSE.test(shortName.trim())) return true;
  if (/\b(cc[\s-]?by|cc0|public\s+domain)\b/i.test(combined)) return true;
  return false;
}

function fallbackLicenseUrl(license: string): string {
  const lower = license.toLowerCase();
  if (lower.includes("cc0")) return "https://creativecommons.org/publicdomain/zero/1.0/";
  if (lower.includes("public domain") || /^pd\b/.test(lower)) {
    return "https://creativecommons.org/publicdomain/mark/1.0/";
  }
  const version = lower.match(/\b(\d\.\d)\b/)?.[1] ?? "4.0";
  if (lower.includes("by-sa")) return `https://creativecommons.org/licenses/by-sa/${version}/`;
  if (lower.includes("by")) return `https://creativecommons.org/licenses/by/${version}/`;
  return "https://commons.wikimedia.org/wiki/Commons:Licensing";
}

function formatOpenverseLicense(license: string, version?: string): string {
  const code = license.toLowerCase().trim();
  if (code === "cc0") return "CC0 1.0";
  if (code === "pdm") return "Public domain";
  const ver = version ? ` ${version.trim()}` : "";
  if (code === "by") return `CC BY${ver}`;
  if (code === "by-sa") return `CC BY-SA${ver}`;
  return license.toUpperCase();
}

type CommonsImageInfo = {
  url?: string;
  thumburl?: string;
  descriptionurl?: string;
  mime?: string;
  width?: number;
  height?: number;
  extmetadata?: Record<string, { value?: string } | undefined>;
};

type CommonsPage = {
  title?: string;
  missing?: unknown;
  imageinfo?: CommonsImageInfo[];
};

function parseCommonsPage(page: CommonsPage): ArtistPhoto | null {
  if (!page || "missing" in page || !page.imageinfo?.length) return null;
  const info = page.imageinfo[0];
  const title = page.title ?? "";
  if (SKIP_FILENAME.test(title)) return null;
  const mime = (info.mime ?? "").toLowerCase();
  if (mime !== "image/jpeg" && mime !== "image/png" && mime !== "image/webp") return null;
  const width = Number(info.width ?? 0);
  const height = Number(info.height ?? 0);
  if (width < 360 || height < 240) return null;
  const ratio = width / height;
  if (ratio < 0.5 || ratio > 2.5) return null;

  const meta = info.extmetadata ?? {};
  const license = stripHtml(meta.LicenseShortName?.value ?? meta.UsageTerms?.value ?? "", 60);
  const usageTerms = stripHtml(meta.UsageTerms?.value ?? "", 80);
  if (!licenseOk(license, usageTerms)) return null;

  const src = validHttpsUrl(info.thumburl || info.url);
  const pageUrl = validHttpsUrl(info.descriptionurl);
  if (!src || !pageUrl) return null;

  const credit =
    stripHtml(meta.Artist?.value, 100) ||
    stripHtml(meta.Credit?.value, 100) ||
    "Wikimedia Commons contributor";
  const licenseUrl = validHttpsUrl(meta.LicenseUrl?.value) || fallbackLicenseUrl(license);

  return {
    src,
    credit,
    license,
    licenseUrl,
    page: pageUrl,
    source: "Wikimedia Commons",
  };
}

async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    const response = await fetch(url, {
      headers: {
        accept: "application/json",
        "user-agent": USER_AGENT,
      },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      cache: "no-store",
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

async function fetchCommonsByTitles(fileNames: string[]): Promise<ArtistPhoto[]> {
  const unique = [...new Set(fileNames.map((name) => name.replace(/^File:/i, "").trim()).filter(Boolean))].slice(0, 8);
  if (!unique.length) return [];
  const titlesParam = unique.map((name) => `File:${name}`).join("|");
  const url =
    `https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*` +
    `&titles=${encodeURIComponent(titlesParam)}` +
    `&prop=imageinfo&iiprop=url|mime|size|extmetadata&iiurlwidth=960`;
  const data = await fetchJson<{ query?: { pages?: Record<string, CommonsPage> } }>(url);
  const pages = Object.values(data?.query?.pages ?? {});
  const results: ArtistPhoto[] = [];
  for (const page of pages) {
    const parsed = parseCommonsPage(page);
    if (parsed) results.push(parsed);
  }
  return results;
}

async function fetchWikipediaArtistPhoto(artist: string): Promise<ArtistPhoto[]> {
  const searchUrl =
    `https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*` +
    `&list=search&srsearch=${encodeURIComponent(`${artist} musician OR band`)}&srlimit=5`;
  const searchData = await fetchJson<{ query?: { search?: { title?: string }[] } }>(searchUrl);

  const candidates = new Set<string>([
    artist,
    `${artist} (band)`,
    `${artist} (musician)`,
    `${artist} (singer)`,
  ]);
  for (const item of searchData?.query?.search ?? []) {
    if (item.title && matchesArtist(artist, item.title)) {
      candidates.add(item.title);
    }
  }

  const titlesParam = [...candidates].slice(0, 6).join("|");
  const pageUrl =
    `https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1` +
    `&titles=${encodeURIComponent(titlesParam)}` +
    `&prop=pageimages|description|extracts&exintro=1&explaintext=1&exchars=260&piprop=name`;

  type WikiPage = {
    title?: string;
    missing?: unknown;
    pageimage?: string;
    description?: string;
    extract?: string;
  };
  const pageData = await fetchJson<{ query?: { pages?: Record<string, WikiPage> } }>(pageUrl);
  const files: string[] = [];
  for (const page of Object.values(pageData?.query?.pages ?? {})) {
    if (!page || "missing" in page || !page.pageimage || !page.title) continue;
    const context = `${page.title} ${page.description ?? ""} ${page.extract ?? ""}`;
    if (!matchesArtist(artist, page.title) && !matchesArtist(artist, page.extract ?? "")) continue;
    if (!MUSIC_TERMS.test(context)) continue;
    files.push(page.pageimage);
  }
  return fetchCommonsByTitles(files);
}

async function searchCommons(artist: string, musicQualified: boolean): Promise<ArtistPhoto[]> {
  const quoted = artist.replace(/"/g, "").trim();
  const query = musicQualified
    ? `filetype:bitmap "${quoted}" (live OR concert OR festival OR musician OR band OR singer OR stage)`
    : `filetype:bitmap "${quoted}"`;
  const url =
    `https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*` +
    `&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(query)}&gsrlimit=8` +
    `&prop=imageinfo&iiprop=url|mime|size|extmetadata&iiurlwidth=960`;
  const data = await fetchJson<{ query?: { pages?: Record<string, CommonsPage> } }>(url);
  const pages = Object.values(data?.query?.pages ?? {});
  const results: ArtistPhoto[] = [];
  for (const page of pages) {
    const meta = page.imageinfo?.[0]?.extmetadata ?? {};
    const context = `${page.title ?? ""} ${stripHtml(meta.ImageDescription?.value ?? "", 240)} ${stripHtml(meta.Categories?.value ?? "", 240)}`;
    if (!matchesArtist(artist, context)) continue;
    if (!musicQualified && !MUSIC_TERMS.test(context) && !/\b(live|concert|stage|festival|tour|performing|guitar|microphone)\b/i.test(context)) {
      continue;
    }
    const parsed = parseCommonsPage(page);
    if (parsed) results.push(parsed);
  }
  return results;
}

async function searchOpenverse(artist: string): Promise<ArtistPhoto[]> {
  const query = `${artist.replace(/"/g, "").trim()} live concert`;
  const url =
    `https://api.openverse.org/v1/images/?q=${encodeURIComponent(query)}` +
    `&license=by,by-sa,cc0,pdm&category=photograph&mature=false&page_size=8`;
  type OpenverseResult = {
    title?: string;
    url?: string;
    thumbnail?: string;
    foreign_landing_url?: string;
    creator?: string;
    license?: string;
    license_version?: string;
    license_url?: string;
    width?: number;
    height?: number;
    tags?: { name?: string }[];
  };
  const data = await fetchJson<{ results?: OpenverseResult[] }>(url);
  const results: ArtistPhoto[] = [];
  for (const item of data?.results ?? []) {
    const tagText = (item.tags ?? []).map((tag) => tag.name ?? "").join(" ");
    const context = `${item.title ?? ""} ${tagText}`;
    if (!matchesArtist(artist, context)) continue;
    if (SKIP_FILENAME.test(item.title ?? "")) continue;
    const width = Number(item.width ?? 0);
    const height = Number(item.height ?? 0);
    if (width && height) {
      if (width < 360 || height < 240) continue;
      const ratio = width / height;
      if (ratio < 0.5 || ratio > 2.5) continue;
    }
    const src = validHttpsUrl(item.thumbnail || item.url);
    const page = validHttpsUrl(item.foreign_landing_url);
    const license = formatOpenverseLicense(item.license ?? "", item.license_version);
    if (!src || !page || !licenseOk(license)) continue;
    results.push({
      src,
      credit: stripHtml(item.creator, 100) || "Creative Commons contributor",
      license,
      licenseUrl: validHttpsUrl(item.license_url) || fallbackLicenseUrl(license),
      page,
      source: "Openverse",
    });
  }
  return results;
}

function dedupePhotos(items: ArtistPhoto[], limit: number): ArtistPhoto[] {
  const seen = new Set<string>();
  const out: ArtistPhoto[] = [];
  for (const item of items) {
    const key = item.page.toLowerCase() || item.src.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
    if (out.length >= limit) break;
  }
  return out;
}

function remember(key: string, photos: ArtistPhoto[]) {
  const { resolved } = cache();
  if (resolved.size >= MAX_CACHE_ENTRIES) {
    const oldest = resolved.keys().next().value;
    if (oldest) resolved.delete(oldest);
  }
  const ttl = photos.length ? POSITIVE_TTL_MS : NEGATIVE_TTL_MS;
  resolved.set(key, { photos, expiresAt: Date.now() + ttl });
}

/**
 * Finds ethically licensed (Creative Commons / Public Domain) artist photos
 * from Wikimedia Commons (via Wikipedia artist pages + Commons search) and
 * Openverse, returning full attribution metadata for every match.
 */
export async function fetchArtistPhotos(artist: string, limit = 6): Promise<ArtistPhoto[]> {
  const clean = artist.trim().replace(/\s+/g, " ").slice(0, 80);
  if (!clean) return [];

  const key = clean.toLowerCase();
  const { resolved, inflight } = cache();
  const cached = resolved.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.photos.slice(0, limit);
  }

  const existing = inflight.get(key);
  if (existing) {
    const photos = await existing;
    return photos.slice(0, limit);
  }

  const request = (async () => {
    try {
      const [wikiPhotos, commonsLivePhotos] = await Promise.all([
        fetchWikipediaArtistPhoto(clean),
        searchCommons(clean, true),
      ]);
      let combined = dedupePhotos([...wikiPhotos, ...commonsLivePhotos], 8);
      if (combined.length < 2) {
        const [commonsGeneral, openversePhotos] = await Promise.all([
          searchCommons(clean, false),
          searchOpenverse(clean),
        ]);
        combined = dedupePhotos([...combined, ...commonsGeneral, ...openversePhotos], 8);
      }
      remember(key, combined);
      return combined;
    } catch {
      return [];
    } finally {
      inflight.delete(key);
    }
  })();

  inflight.set(key, request);
  const photos = await request;
  return photos.slice(0, limit);
}

export async function fetchArtistPhoto(artist: string): Promise<ArtistPhoto | null> {
  const photos = await fetchArtistPhotos(artist, 1);
  return photos[0] ?? null;
}
