import {
  publishedListicles,
  publishedPlaylists,
  publishedPosts,
  publishedSongs,
} from "@/lib/published";

export type ArtistEntry = {
  slug: string;
  name: string;
  reviews: { slug: string; title: string; date: string; category: string }[];
  songs: { slug: string; title: string; pinDate: string }[];
  playlists: { slug: string; title: string; trackTitle: string }[];
  listicles: { slug: string; title: string; trackTitle: string }[];
  total: number;
};

export function artistSlug(name: string) {
  return name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

// Handles simple collabs like "Artist A & Artist B" or "Artist A, Artist B" if you want them split later;
// for now it keeps the exact artist string cleanly grouped by slug.
function getOrCreate(map: Map<string, ArtistEntry>, rawName: string) {
  const name = rawName.trim();
  if (!name) return null;
  const slug = artistSlug(name);
  if (!slug) return null;
  let entry = map.get(slug);
  if (!entry) {
    entry = { slug, name, reviews: [], songs: [], playlists: [], listicles: [], total: 0 };
    map.set(slug, entry);
  }
  return entry;
}

export async function getArtistIndex(): Promise<ArtistEntry[]> {
  const [posts, songs, playlists, listicles] = await Promise.all([
    publishedPosts(),
    publishedSongs(),
    publishedPlaylists(),
    publishedListicles(),
  ]);

  const map = new Map<string, ArtistEntry>();

  for (const post of posts) {
    if (post.status === "draft") continue;
    const entry = getOrCreate(map, String(post.artist ?? ""));
    if (!entry) continue;
    entry.reviews.push({
      slug: post.slug,
      title: String(post.title ?? post.slug),
      date: String(post.date ?? ""),
      category: String(post.category ?? "review"),
    });
    entry.total += 1;
  }

  for (const song of songs) {
    const entry = getOrCreate(map, String(song.artist ?? ""));
    if (!entry) continue;
    entry.songs.push({
      slug: song.slug,
      title: String(song.title ?? song.slug),
      pinDate: String(song.pinDate ?? ""),
    });
    entry.total += 1;
  }

  for (const playlist of playlists) {
    if (playlist.status === "draft" || !Array.isArray(playlist.tracks)) continue;
    for (const track of playlist.tracks) {
      const entry = getOrCreate(map, String(track.artist ?? ""));
      if (!entry) continue;
      entry.playlists.push({
        slug: playlist.slug,
        title: String(playlist.title ?? playlist.slug),
        trackTitle: String(track.title ?? ""),
      });
      entry.total += 1;
    }
  }

  for (const listicle of listicles) {
    if (!Array.isArray(listicle.tracks)) continue;
    for (const track of listicle.tracks) {
      const entry = getOrCreate(map, String(track.artist ?? ""));
      if (!entry) continue;
      entry.listicles.push({
        slug: listicle.slug,
        title: String(listicle.title ?? listicle.slug),
        trackTitle: String(track.title ?? ""),
      });
      entry.total += 1;
    }
  }

  return [...map.values()].sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
}

export async function getArtistBySlug(slug: string): Promise<ArtistEntry | null> {
  const all = await getArtistIndex();
  return all.find((item) => item.slug === slug) ?? null;
}
