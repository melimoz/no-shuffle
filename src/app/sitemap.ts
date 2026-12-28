import type { MetadataRoute } from "next";
import { ARCHIVE } from "@/lib/archive";
import { publishedListicles, publishedPlaylists, publishedPosts } from "@/lib/published";
import { SITE_ORIGIN } from "@/lib/site";

export const dynamic = "force-dynamic";

function asDate(value?: string) {
  if (!value) return undefined;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [posts, listicles, playlists] = await Promise.all([
    publishedPosts(),
    publishedListicles(),
    publishedPlaylists(),
  ]);
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${SITE_ORIGIN}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_ORIGIN}/song-of-the-day`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_ORIGIN}/reviews`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_ORIGIN}/news`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_ORIGIN}/listicles`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_ORIGIN}/playlists`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_ORIGIN}/games`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_ORIGIN}/shuffle-grid`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_ORIGIN}/odd-one-out`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_ORIGIN}/lyric-match`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_ORIGIN}/cover-art`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_ORIGIN}/timeline`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_ORIGIN}/videos`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_ORIGIN}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_ORIGIN}/archive`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_ORIGIN}/tags`, lastModified: now, changeFrequency: "weekly", priority: 0.6 },
    { url: `${SITE_ORIGIN}/submit`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];

  const reviewPages: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${SITE_ORIGIN}/reviews/${post.slug}`,
    lastModified: asDate(post.date) ?? now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const listiclePages: MetadataRoute.Sitemap = listicles.map((piece) => ({
    url: `${SITE_ORIGIN}${piece.path}`,
    lastModified: asDate(piece.date) ?? now,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const playlistPages: MetadataRoute.Sitemap = playlists.map((piece) => ({
    url: `${SITE_ORIGIN}${piece.path}`,
    lastModified: asDate(piece.date) ?? now,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const archivePages: MetadataRoute.Sitemap = ARCHIVE.map((post) => ({
    url: `${SITE_ORIGIN}/archive/${encodeURIComponent(post.slug)}`,
    lastModified: asDate(post.date),
    changeFrequency: "yearly",
    priority: 0.5,
  }));

  return [...staticPages, ...reviewPages, ...listiclePages, ...playlistPages, ...archivePages];
}
