import "server-only";
import { appleLinkFrom, parseBandcampUrl, parseEmbed, type EmbedKind } from "./embeds";
import { sql } from "./db";
import { anchorsToMarkdown } from "./rich-text";
import { COPY_DEFAULTS, COPY_LIMITS, isSiteImageSrc, ledgerShown, stickerList, type CopyKey } from "./site-settings";
import { isVerdict, ratingFrom } from "./verdicts";

export type StudioRow = {
  id: string;
  kind: string;
  slug: string;
  body: Record<string, unknown>;
  seeded: boolean;
};

const CATEGORIES = new Set(["review", "live", "news", "opinion", "essays"]);

function text(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value.replace(/\u0000/g, "").trim().slice(0, max);
}

function plain(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  return value
    .replace(/\u0000/g, "")
    .replace(/<[^>]*>/g, "")
    .trim()
    .slice(0, max);
}

function imageOrBlank(value: unknown) {
  const raw = plain(value, 500);
  return raw && isSiteImageSrc(raw) ? raw : "";
}

function httpsUrl(value: unknown, max = 500) {
  const raw = text(value, max);
  if (!raw) return "";
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return "";
  }
  if (url.protocol !== "https:" || url.username || url.password) return "";
  return url.toString();
}

function imageOrUploadUrl(value: unknown, max = 500) {
  const raw = text(value, max);
  if (!raw) return "";
  if (/^\/api\/site-media\/post-[a-f0-9]{12}$/.test(raw)) return raw;
  return httpsUrl(raw, max);
}

function appleUrlFrom(value: unknown, allowKinds?: EmbedKind[]) {
  const link = appleLinkFrom(value, allowKinds);
  return link ? link.open : "";
}

function bandcampUrlFrom(value: unknown) {
  return parseBandcampUrl(value) ?? "";
}

function paragraphs(value: unknown, maxItems: number, maxLen: number) {
  const source = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(/\n+/)
      : [];
  return source.map((item) => text(anchorsToMarkdown(String(item)), maxLen)).filter(Boolean).slice(0, maxItems);
}

function tags(value: unknown) {
  const source = Array.isArray(value) ? value.join(",") : text(value, 240);
  return source
    .split(",")
    .map((tag) => tag.trim().slice(0, 32))
    .filter(Boolean)
    .slice(0, 8);
}

function linesOf(value: unknown) {
  if (Array.isArray(value)) return value.map((item) => text(item, 64)).filter(Boolean).slice(0, 40);
  return text(value, 4000);
}

function chartLines(value: unknown) {
  if (!Array.isArray(value)) return "";
  return value
    .map((row) => {
      if (!row || typeof row !== "object") return "";
      const record = row as { name?: unknown; scrobbles?: unknown };
      const name = text(record.name, 80);
      const count = text(record.scrobbles, 16);
      return name ? `${name} | ${count}` : "";
    })
    .filter(Boolean)
    .join("\n");
}

function copyBody(body: Record<string, unknown>) {
  const copy = {} as Record<CopyKey, string>;
  for (const key of Object.keys(COPY_DEFAULTS) as CopyKey[]) {
    copy[key] = text(anchorsToMarkdown(typeof body[key] === "string" ? body[key] : ""), COPY_LIMITS[key]);
  }
  return copy;
}

function dateOk(value: unknown) {
  const raw = text(value, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return "";
  return raw;
}

function youtubeId(value: unknown) {
  const raw = text(value, 200);
  if (!raw) return "";
  if (/^[A-Za-z0-9_-]{11}$/.test(raw)) return raw;
  const match = raw.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{11})/);
  return match?.[1] ?? "";
}

export function spotifyFrom(value: unknown) {
  const raw = text(value, 300);
  if (!raw) return null;
  const parsed = parseEmbed(raw);
  if ("error" in parsed || parsed.service !== "spotify") return null;
  if (parsed.kind !== "track" && parsed.kind !== "album") return null;
  return { kind: parsed.kind, id: parsed.open.split("/").pop() ?? "" };
}

export function spotifyAnyFrom(value: unknown) {
  const raw = text(value, 300);
  if (!raw) return null;
  const parsed = parseEmbed(raw);
  if ("error" in parsed || parsed.service !== "spotify") return null;
  return { kind: parsed.kind, id: parsed.open.split("/").pop() ?? "", url: parsed.open };
}

export function spotifyPlaylistFrom(value: unknown) {
  const raw = text(value, 300);
  if (!raw) return null;
  const parsed = parseEmbed(raw);
  if ("error" in parsed || parsed.service !== "spotify" || parsed.kind !== "playlist") return null;
  return { kind: "playlist" as const, id: parsed.open.split("/").pop() ?? "", url: parsed.open };
}

function trackCountValue(value: unknown) {
  const num = typeof value === "number" ? value : Number(String(value ?? "").trim());
  if (!Number.isFinite(num) || num <= 0) return 0;
  return Math.min(1000, Math.round(num));
}

function normalizeKeyTracks(value: unknown) {
  if (!Array.isArray(value)) return [];
  const out: { position: number; note: string }[] = [];
  for (const row of value.slice(0, 20)) {
    if (!row || typeof row !== "object") continue;
    const item = row as Record<string, unknown>;
    const position = Math.round(Number(item.position) || 0);
    const note = text(item.note, 400);
    if (position > 0 && note) {
      out.push({ position, note });
    }
  }
  return out;
}

export function normalizePlaylistTracks(value: unknown) {
  if (!Array.isArray(value)) return [];
  const out: {
    rank: number;
    title: string;
    artist: string;
    album?: string;
    uri: string;
    href: string;
    durationMs?: number;
  }[] = [];
  for (const row of value.slice(0, 300)) {
    if (!row || typeof row !== "object") continue;
    const item = row as Record<string, unknown>;
    const title = text(item.title, 160);
    const artist = text(item.artist, 160);
    const album = text(item.album, 160);
    const rawUri = text(item.uri, 120);
    const rawHref = text(item.href, 300);
    const idFromUri = /^spotify:track:([A-Za-z0-9]{10,40})$/.exec(rawUri)?.[1];
    const idFromHref = /open\.spotify\.com\/track\/([A-Za-z0-9]{10,40})/.exec(rawHref)?.[1];
    const trackId = idFromUri || idFromHref;
    if (!title || !trackId) continue;
    const rawDuration = typeof item.durationMs === "number" ? Math.round(item.durationMs) : 0;
    const durationMs = Number.isFinite(rawDuration) && rawDuration > 0 && rawDuration < 7_200_000 ? rawDuration : undefined;
    out.push({
      rank: out.length + 1,
      title,
      artist: artist || "Unknown Artist",
      ...(album ? { album } : {}),
      uri: `spotify:track:${trackId}`,
      href: `https://open.spotify.com/track/${trackId}`,
      ...(durationMs ? { durationMs } : {}),
    });
  }
  return out;
}

export function normalizeDoc(kind: string, slug: string, input: unknown) {
  const body = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  if (kind === "post") {
    const category = CATEGORIES.has(text(body.category, 20)) ? text(body.category, 20) : "review";
    const live = category === "live";
    const unrated = category === "news" || category === "opinion" || category === "essays";
    const rawVerdict = text(body.verdict, 40);
    const rating = ratingFrom(rawVerdict, live || unrated ? "" : text(body.skips, 24), live || unrated ? [] : body.sideTags);
    const spotify = spotifyAnyFrom(body.spotifyUrl);
    return {
      title: text(body.title, 140) || "Untitled",
      dek: text(body.dek, 500),
      date: dateOk(body.date) || new Date().toISOString().slice(0, 10),
      artist: text(body.artist, 80),
      work: text(body.work, 120),
      tags: tags(body.tags),
      verdict: unrated ? "" : live ? (isVerdict(rawVerdict) ? rawVerdict : "") : rating.verdict,
      skips: live || unrated ? "" : (rating.skips ?? ""),
      sideTags: live || unrated ? [] : rating.sideTags,
      paragraphs: paragraphs(body.paragraphs, 40, 2500),
      quote: text(body.quote, 400),
      category,
      format:
        body.format === "ep" || body.format === "album" || body.format === "song"
          ? body.format
          : spotify?.kind === "album"
            ? "album"
            : "song",
      spotifyUrl: httpsUrl(body.spotifyUrl, 300),
      appleUrl: appleUrlFrom(body.appleUrl, ["track", "album", "playlist"]),
      bandcampUrl: bandcampUrlFrom(body.bandcampUrl),
      status: body.status === "draft" ? "draft" : "published",
      venue: text(body.venue, 80),
      city: text(body.city, 80),
      showDate: dateOk(body.showDate),
      opener: text(body.opener, 80),
      newsKeyDate: text(body.newsKeyDate, 80),
      newsLabel: text(body.newsLabel, 100),
      newsActionUrl: httpsUrl(body.newsActionUrl, 500),
      newsActionLabel: text(body.newsActionLabel, 60),
      youtubeId: youtubeId(body.youtubeUrl || body.youtubeId),
      image: imageOrUploadUrl(body.image, 500),
      imageCredit: plain(body.imageCredit, 120),
      imageLicense: plain(body.imageLicense, 60),
      imageLicenseUrl: httpsUrl(body.imageLicenseUrl, 300),
      imagePage: httpsUrl(body.imagePage, 500),
      cover: imageOrUploadUrl(body.cover, 500),
      heroImage: imageOrUploadUrl(body.heroImage, 500),
      heroCaption: text(body.heroCaption, 240),
      featureLayout: body.featureLayout === true || body.featureLayout === "true",
      dropCap: body.dropCap === true || body.dropCap === "true",
    };
  }
  if (kind === "song") {
    const notes = paragraphs(body.commentary, 2, 800);
    const spotify = spotifyFrom(body.spotifyUrl);
    return {
      title: text(body.title, 140) || "Untitled",
      artist: text(body.artist, 80),
      year: text(body.year, 4) === "2025" ? "2025" : "2026",
      list: text(body.list, 80) || "Song of the day",
      tags: tags(body.tags),
      commentary: [notes[0] ?? "", notes[1] ?? ""] as [string, string],
      spotifyUrl: httpsUrl(body.spotifyUrl, 300),
      spotifyId: spotify?.id ?? "",
      kind: spotify?.kind ?? "track",
      appleUrl: appleUrlFrom(body.appleUrl, ["track", "album"]),
      bandcampUrl: bandcampUrlFrom(body.bandcampUrl),
      youtubeId: youtubeId(body.youtubeUrl || body.youtubeId),
      pinDate: dateOk(body.pinDate),
      cover: imageOrUploadUrl(body.cover, 500),
    };
  }
  if (kind === "listicle") {
    const spotify = spotifyPlaylistFrom(body.spotifyUrl);
    const tracks = normalizePlaylistTracks(body.tracks);
    return {
      title: text(body.title, 140) || "Untitled",
      dek: text(body.dek, 600),
      date: dateOk(body.date) || new Date().toISOString().slice(0, 10),
      stamp: plain(body.stamp, 16).toUpperCase() || "BEST OF",
      subtitle: plain(body.subtitle, 120) || "Melissa Shain",
      pull: text(body.pull, 300),
      paragraphs: paragraphs(body.paragraphs, 12, 2500),
      spotifyUrl: spotify?.url ?? httpsUrl(body.spotifyUrl, 300),
      spotifyId: spotify?.id ?? "",
      appleUrl: appleUrlFrom(body.appleUrl, ["playlist"]),
      cover: imageOrUploadUrl(body.cover, 500),
      trackCount: trackCountValue(body.trackCount) || tracks.length,
      tracks,
      keyTracks: normalizeKeyTracks(body.keyTracks),
    };
  }
  if (kind === "playlist") {
    const spotify = spotifyPlaylistFrom(body.spotifyUrl);
    const tracks = normalizePlaylistTracks(body.tracks);
    return {
      title: text(body.title, 140) || "Untitled",
      dek: text(body.dek, 600),
      date: dateOk(body.date) || new Date().toISOString().slice(0, 10),
      stamp: plain(body.stamp, 16).toUpperCase() || "MIX",
      subtitle: plain(body.subtitle, 120) || "Melissa Shain",
      pull: text(body.pull, 300),
      paragraphs: paragraphs(body.paragraphs, 12, 2500),
      spotifyUrl: spotify?.url ?? httpsUrl(body.spotifyUrl, 300),
      spotifyId: spotify?.id ?? "",
      appleUrl: appleUrlFrom(body.appleUrl, ["playlist"]),
      status: body.status === "draft" ? "draft" : "published",
      cover: imageOrUploadUrl(body.cover, 500),
      trackCount: trackCountValue(body.trackCount) || tracks.length,
      tracks,
      keyTracks: normalizeKeyTracks(body.keyTracks),
    };
  }
  if (kind === "lead") {
    const target = text(body.target, 100);
    return {
      target: /^(post|listicle|playlist):[a-z0-9-]{1,80}$/.test(target) ? target : "listicle:best-of-2026-so-far",
    };
  }
  if (kind === "about") {
    return {
      description: text(body.description, 240),
      pull: text(body.pull, 300),
      paragraphs: paragraphs(body.paragraphs, 8, 2000),
    };
  }
  if (kind === "settings") {
    const bannerTarget = text(body.bannerTarget, 100);
    return {
      slogan: plain(body.slogan, 140),
      footerTagline: plain(body.footerTagline, 160),
      footerSignoff: plain(body.footerSignoff, 120),
      aboutPhoto: imageOrBlank(body.aboutPhoto),
      aboutPhotoAlt: plain(body.aboutPhotoAlt, 180),
      aboutCaption: plain(body.aboutCaption, 280),
      authorAvatar: imageOrBlank(body.authorAvatar),
      pull: plain(body.pull, 300),
      stickers: stickerList(body.stickers),
      followBlurb: plain(body.followBlurb, 240),
      ledgerVisible: ledgerShown(body.ledgerVisible),
      nowAlso: linesOf(body.nowAlso),
      ledgerAlso: linesOf(body.ledgerAlso),
      ledgerChart: text(typeof body.ledgerChart === "string" ? body.ledgerChart : chartLines(body.ledgerChart), 2000),
      bannerTarget: /^(post|listicle|playlist):[a-z0-9-]{1,80}$/.test(bannerTarget) ? bannerTarget : "",
      bannerLabel: plain(body.bannerLabel, 40),
      bannerText: plain(body.bannerText, 140),
      ...copyBody(body),
    };
  }
  if (kind === "videos" || kind === "favorites") {
    return { items: Array.isArray(body.items) ? body.items : [] };
  }
  if (kind === "pinned") {
    const target = text(body.target, 100);
    return {
      src: imageOrUploadUrl(body.src, 500),
      alt: text(body.alt, 180),
      note: text(body.note, 280),
      credit: text(body.credit, 240),
      creditUrl: httpsUrl(body.creditUrl, 400),
      target: /^(post|listicle|playlist):[a-z0-9-]{1,80}$/.test(target) ? target : "",
    };
  }
  return null;
}

export function docIdOk(id: string) {
  return /^(post|song|listicle|playlist):[A-Za-z0-9-]{1,80}$|^about$|^pinned$|^lead$|^settings$|^videos$|^favorites$/.test(id);
}

export function slugOk(slug: string) {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length <= 80;
}

function asBody(value: unknown): Record<string, unknown> {
  if (value && typeof value === "object") return value as Record<string, unknown>;
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value) as unknown;
      if (parsed && typeof parsed === "object") return parsed as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  return {};
}

export async function listDocs() {
  const rows = await sql<{ id: string; kind: string; slug: string; body: unknown; seeded: boolean }>(
    "select id, kind, slug, body, seeded from studio_docs",
  );
  return rows.map((row) => ({ ...row, body: asBody(row.body) }));
}

export async function getDoc(id: string): Promise<StudioRow | null> {
  const rows = await sql<{ id: string; kind: string; slug: string; body: unknown; seeded: boolean }>(
    "select id, kind, slug, body, seeded from studio_docs where id = $1",
    [id],
  );
  const row = rows[0];
  return row ? { ...row, body: asBody(row.body) } : null;
}

export type StudioRevision = {
  id: string;
  docId: string;
  kind: string;
  slug: string;
  body: Record<string, unknown>;
  savedAt: string;
};

const MAX_REVISIONS_PER_DOC = 20;

export async function recordRevision(row: StudioRow) {
  if ((row.body as { deleted?: unknown })?.deleted === true) return;
  try {
    await sql(
      `insert into studio_revisions (doc_id, kind, slug, body)
       values ($1, $2, $3, $4::jsonb)`,
      [row.id, row.kind, row.slug, JSON.stringify(row.body)],
    );
    await sql(
      `delete from studio_revisions
       where doc_id = $1
         and id not in (
           select id from studio_revisions
           where doc_id = $1
           order by id desc
           limit $2
         )`,
      [row.id, MAX_REVISIONS_PER_DOC],
    );
  } catch {
    // Do not block saving if revision table is unavailable
  }
}

export async function listRevisions(docId: string, limit = MAX_REVISIONS_PER_DOC): Promise<StudioRevision[]> {
  if (!docIdOk(docId)) return [];
  try {
    const rows = await sql<{
      id: string | number;
      doc_id: string;
      kind: string;
      slug: string;
      body: unknown;
      saved_at: Date | string;
    }>(
      `select id, doc_id, kind, slug, body, saved_at
       from studio_revisions
       where doc_id = $1
       order by id desc
       limit $2`,
      [docId, Math.max(1, Math.min(MAX_REVISIONS_PER_DOC, limit))],
    );
    return rows.map((row) => ({
      id: String(row.id),
      docId: row.doc_id,
      kind: row.kind,
      slug: row.slug,
      body: asBody(row.body),
      savedAt: row.saved_at instanceof Date ? row.saved_at.toISOString() : String(row.saved_at),
    }));
  } catch {
    return [];
  }
}

export async function saveDoc(row: { id: string; kind: string; slug: string; body: Record<string, unknown>; seeded: boolean }) {
  const nextJson = JSON.stringify(row.body);
  const existing = await getDoc(row.id).catch(() => null);
  if (existing && JSON.stringify(existing.body) !== nextJson) {
    await recordRevision(existing);
  }
  await sql(
    `insert into studio_docs (id, kind, slug, body, seeded, updated_at)
     values ($1, $2, $3, $4::jsonb, $5, now())
     on conflict (id) do update set kind = $2, slug = $3, body = $4::jsonb, seeded = $5, updated_at = now()`,
    [row.id, row.kind, row.slug, nextJson, row.seeded],
  );
}

export async function deleteDoc(id: string) {
  await sql("delete from studio_docs where id = $1", [id]);
}
