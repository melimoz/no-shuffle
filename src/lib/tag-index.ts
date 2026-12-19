import "server-only";
import { ARCHIVE, type ArchivePost } from "./archive";
import type { Post, Song } from "./content";
import { publishedAllSongs, publishedPosts, publishedRecentSongs } from "./published";
import { tagSlug } from "./tags";

export type TagSummary = {
  slug: string;
  label: string;
  count: number;
};

export type TaggedSong = {
  song: Song;
  href: string;
  dateLabel: string;
};

export type TagBundle = {
  slug: string;
  label: string;
  posts: Post[];
  songs: TaggedSong[];
  archive: ArchivePost[];
  total: number;
};

export async function allTags(): Promise<TagSummary[]> {
  const [posts, songs] = await Promise.all([publishedPosts(), publishedAllSongs()]);
  const buckets = new Map<string, { label: string; count: number; priority: number }>();

  const bump = (rawLabel: string, explicitSlug: string | undefined, priority: number) => {
    const label = rawLabel.trim();
    if (!label) return;
    const slug = explicitSlug ? tagSlug(explicitSlug) : tagSlug(label);
    if (!slug) return;
    const existing = buckets.get(slug);
    if (!existing) {
      buckets.set(slug, { label, count: 1, priority });
    } else {
      existing.count += 1;
      if (priority < existing.priority) {
        existing.label = label;
        existing.priority = priority;
      }
    }
  };

  for (const post of posts) {
    const seen = new Set<string>();
    for (const tag of post.tags) {
      const slug = tagSlug(tag);
      if (!slug || seen.has(slug)) continue;
      seen.add(slug);
      bump(tag, undefined, 1);
    }
  }
  for (const { song } of songs) {
    const seen = new Set<string>();
    for (const tag of song.tags) {
      const slug = tagSlug(tag);
      if (!slug || seen.has(slug)) continue;
      seen.add(slug);
      bump(tag, undefined, 2);
    }
  }
  for (const post of ARCHIVE) {
    const seen = new Set<string>();
    for (const category of post.categories) {
      const slug = tagSlug(category.slug || category.name);
      if (!slug || seen.has(slug)) continue;
      seen.add(slug);
      bump(category.name, category.slug, 3);
    }
  }

  return [...buckets.entries()]
    .map(([slug, item]) => ({ slug, label: item.label, count: item.count }))
    .sort((a, b) => (b.count !== a.count ? b.count - a.count : a.label.localeCompare(b.label)));
}

export async function itemsForTag(rawParam: string): Promise<TagBundle | null> {
  let decoded = rawParam;
  try {
    decoded = decodeURIComponent(rawParam);
  } catch {
    decoded = rawParam;
  }
  const slug = tagSlug(decoded);
  if (!slug) return null;

  const [posts, allSongs, recentSongs] = await Promise.all([
    publishedPosts(),
    publishedAllSongs(),
    publishedRecentSongs(10),
  ]);

  let label = "";

  const matchedPosts = posts.filter((post) => {
    const hit = post.tags.find((tag) => tagSlug(tag) === slug);
    if (hit && !label) label = hit.trim();
    return Boolean(hit);
  });

  const recentBySpotify = new Map(recentSongs.map((item) => [item.spotifyId, item.iso]));
  const matchedSongs: TaggedSong[] = [];
  for (const { song, pinDate } of allSongs) {
    const hit = song.tags.find((tag) => tagSlug(tag) === slug);
    if (!hit) continue;
    if (!label) label = hit.trim();
    const recentIso = recentBySpotify.get(song.spotifyId);
    matchedSongs.push({
      song,
      href: recentIso ? `/song-of-the-day#${recentIso}` : "/song-of-the-day",
      dateLabel: pinDate || recentIso || song.year,
    });
  }

  const matchedArchive = ARCHIVE.filter((post) => {
    const hit = post.categories.find(
      (category) => tagSlug(category.slug) === slug || tagSlug(category.name) === slug,
    );
    if (hit && !label) label = hit.name.trim();
    return Boolean(hit);
  });

  const total = matchedPosts.length + matchedSongs.length + matchedArchive.length;
  if (total === 0) return null;

  return {
    slug,
    label: label || decoded,
    posts: matchedPosts,
    songs: matchedSongs,
    archive: matchedArchive,
    total,
  };
}
