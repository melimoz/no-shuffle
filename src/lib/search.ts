import "server-only";
import monthlyMixesData from "@/data/monthly-mixes.json";
import { ARCHIVE, archivePlain } from "./archive";
import { pieceMark } from "./content";
import { publishedAllSongs, publishedListicles, publishedPlaylists, publishedPosts, publishedVideos } from "./published";

export type SearchSection = "article" | "playlist" | "song" | "video" | "archive";

export type SearchHit = {
  id: string;
  section: SearchSection;
  badge: string;
  title: string;
  subtitle: string;
  snippet: string;
  href: string;
  date: string;
  score: number;
};

type MonthlyMixRow = { year: number; month: number; label: string; id: string; note?: string };

function cleanSnippet(text: string, terms: string[], max = 180) {
  const flat = text.replace(/\s+/g, " ").trim();
  if (!flat) return "";
  if (flat.length <= max) return flat;
  const lower = flat.toLowerCase();
  let pos = -1;
  for (const term of terms) {
    const idx = lower.indexOf(term);
    if (idx !== -1 && (pos === -1 || idx < pos)) pos = idx;
  }
  if (pos === -1 || pos < 60) return `${flat.slice(0, max - 1).trimEnd()}...`;
  const start = Math.max(0, pos - 48);
  const slice = flat.slice(start, start + max - 1).trim();
  return `${start > 0 ? "..." : ""}${slice}${start + max - 1 < flat.length ? "..." : ""}`;
}

function scoreMatch(terms: string[], primary: string, secondary: string, body: string) {
  const p = primary.toLowerCase();
  const s = secondary.toLowerCase();
  const b = body.toLowerCase();
  const all = `${p} ${s} ${b}`;
  for (const term of terms) {
    if (!all.includes(term)) return 0;
  }
  let score = 0;
  const phrase = terms.join(" ");
  if (p.includes(phrase)) score += 12;
  else if (s.includes(phrase)) score += 7;
  else if (b.includes(phrase)) score += 3;
  for (const term of terms) {
    if (p.includes(term)) score += 6;
    if (s.includes(term)) score += 3;
    if (b.includes(term)) score += 1;
  }
  return score;
}

export async function searchSite(rawQuery: string): Promise<SearchHit[]> {
  const trimmed = rawQuery.trim().slice(0, 120);
  if (!trimmed) return [];
  const terms = trimmed
    .toLowerCase()
    .split(/\s+/)
    .filter((term) => term.length > 0)
    .slice(0, 8);
  if (!terms.length) return [];

  const [posts, playlists, listicles, songs, videos] = await Promise.all([
    publishedPosts(),
    publishedPlaylists(),
    publishedListicles(),
    publishedAllSongs(),
    publishedVideos(),
  ]);

  const hits: SearchHit[] = [];

  for (const post of posts) {
    const primary = `${post.title} ${post.artist} ${post.work}`;
    const secondary = `${post.dek} ${post.tags.join(" ")} ${post.live?.venue ?? ""} ${post.live?.city ?? ""} ${post.news?.labelOrTour ?? ""}`;
    const body = post.blocks.map((block) => block.text).join(" ");
    const score = scoreMatch(terms, primary, secondary, body);
    if (!score) continue;
    hits.push({
      id: `article:${post.slug}`,
      section: "article",
      badge: pieceMark(post).label,
      title: post.title,
      subtitle: [post.artist, post.work].filter(Boolean).join(" - "),
      snippet: cleanSnippet(post.dek || body, terms),
      href: `/reviews/${post.slug}`,
      date: post.date,
      score,
    });
  }

  for (const piece of [...playlists, ...listicles]) {
    const primary = `${piece.title} ${piece.stamp}`;
    const secondary = `${piece.dek} ${piece.pull}`;
    const trackText = piece.tracks.map((t) => `${t.artist} ${t.title}`).join(" ");
    const body = `${piece.paragraphs.join(" ")} ${trackText}`;
    const score = scoreMatch(terms, primary, secondary, body);
    if (!score) continue;
    const matchedTracks = piece.tracks
      .filter((t) => {
        const hay = `${t.artist} ${t.title}`.toLowerCase();
        return terms.some((term) => hay.includes(term));
      })
      .slice(0, 2);
    const trackNote = matchedTracks.length
      ? `Includes: ${matchedTracks.map((t) => `${t.artist} - ${t.title}`).join(" / ")}`
      : "";
    hits.push({
      id: `${piece.kind}:${piece.slug}`,
      section: "playlist",
      badge: piece.kind === "listicle" ? "Best Of" : "Playlist",
      title: piece.title,
      subtitle: piece.trackCount > 0 ? `${piece.trackCount} tracks` : piece.stamp,
      snippet: trackNote || cleanSnippet(piece.dek || piece.paragraphs.join(" "), terms),
      href: piece.path,
      date: piece.date,
      score,
    });
  }

  for (const { song, pinDate } of songs) {
    const primary = `${song.title} ${song.artist}`;
    const secondary = `${song.list} ${song.tags.join(" ")}`;
    const body = song.commentary.join(" ");
    const score = scoreMatch(terms, primary, secondary, body);
    if (!score) continue;
    hits.push({
      id: `song:${song.spotifyId}:${song.title}`,
      section: "song",
      badge: "On Rotation",
      title: `${song.artist} - ${song.title}`,
      subtitle: song.list,
      snippet: cleanSnippet(body, terms),
      href: pinDate ? `/song-of-the-day#${pinDate}` : "/song-of-the-day",
      date: pinDate || `${song.year}-01-01`,
      score,
    });
  }

  for (const video of videos) {
    const primary = `${video.artist} ${video.title}`;
    const secondary = `${video.tag} ${video.shelf}`;
    const body = video.note;
    const score = scoreMatch(terms, primary, secondary, body);
    if (!score) continue;
    hits.push({
      id: `video:${video.id}`,
      section: "video",
      badge: "Video",
      title: `${video.artist} - ${video.title}`,
      subtitle: video.tag || (video.shelf === "year" ? "2026 list" : "Favorites"),
      snippet: cleanSnippet(video.note, terms),
      href: `/videos#v-${video.id}`,
      date: video.date || "2026-01-01",
      score,
    });
  }

  for (const post of ARCHIVE) {
    const primary = post.title;
    const secondary = post.categories.map((c) => c.name).join(" ");
    const body = archivePlain(post);
    const score = scoreMatch(terms, primary, secondary, body);
    if (!score) continue;
    hits.push({
      id: `archive:${post.slug}`,
      section: "archive",
      badge: "Archive",
      title: post.title,
      subtitle: post.categories.slice(0, 3).map((c) => c.name).join(" · "),
      snippet: cleanSnippet(body, terms),
      href: `/archive/${post.slug}`,
      date: post.date,
      score,
    });
  }

  for (const mix of monthlyMixesData as MonthlyMixRow[]) {
    const primary = `${mix.label} ${mix.year}`;
    const secondary = "monthly mix playlist archive spotify";
    const body = mix.note ?? "";
    const score = scoreMatch(terms, primary, secondary, body);
    if (!score) continue;
    hits.push({
      id: `mix:${mix.id}`,
      section: "archive",
      badge: "Monthly Mix",
      title: mix.label,
      subtitle: `${mix.year} Archive Mix`,
      snippet: mix.note || `Monthly Spotify mix from ${mix.label}.`,
      href: "/archive?tab=mixes",
      date: `${mix.year}-${String(mix.month).padStart(2, "0")}-01`,
      score,
    });
  }

  return hits
    .sort((a, b) => b.score - a.score || b.date.localeCompare(a.date))
    .slice(0, 80);
}
