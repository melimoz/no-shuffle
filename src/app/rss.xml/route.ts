import { publishedListicles, publishedPlaylists, publishedPosts } from "@/lib/published";
import { renderRss, type RssItem } from "@/lib/rss";

export const dynamic = "force-dynamic";

export async function GET() {
  const [posts, listicles, playlists] = await Promise.all([
    publishedPosts(),
    publishedListicles(),
    publishedPlaylists(),
  ]);
  const writing: RssItem[] = posts
    .filter((post) => post.category !== "listicles")
    .map((post) => ({
      title: post.title,
      href: `/reviews/${post.slug}`,
      date: post.date,
      summary: post.dek,
      category: post.category,
    }));
  const rounds: RssItem[] = [
    ...posts
      .filter((post) => post.category === "listicles")
      .map((post) => ({
        title: post.title,
        href: `/reviews/${post.slug}`,
        date: post.date,
        summary: post.dek,
        category: post.category,
      })),
    ...listicles.map((piece) => ({
      title: piece.title,
      href: piece.path,
      date: piece.date,
      summary: piece.dek,
      category: "listicles" as const,
    })),
    ...playlists.map((piece) => ({
      title: piece.title,
      href: piece.path,
      date: piece.date,
      summary: piece.dek,
      category: "playlist" as const,
    })),
  ];
  const ordered = [...writing, ...rounds].sort((left, right) =>
    left.date === right.date ? 0 : left.date < right.date ? 1 : -1,
  );
  const xml = renderRss(ordered);
  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
