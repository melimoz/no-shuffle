import type { Metadata } from "next";
import { ReviewFeed } from "@/components/ReviewFeed";
import { VerdictKey } from "@/components/VerdictKey";
import { coverFromUri } from "@/lib/artwork";
import { postCover, reviewFormat, visibleRating, type FeedEntry } from "@/lib/content";
import { byNewest } from "@/lib/order";
import { publishedListicles, publishedPosts } from "@/lib/published";

export const metadata: Metadata = {
  title: "Reviews",
  description: "2026 reviews, opinions, essays, and the Best Ofs from No Shuffle.",
};

export const dynamic = "force-dynamic";

export default async function ReviewsPage() {
  const written = await publishedPosts();
  const listicles = await publishedListicles();
  const fromPost = (post: (typeof written)[number]): FeedEntry => ({
    slug: post.slug,
    title: post.title,
    dek: post.dek,
    category: post.category,
    date: post.date,
    artist: post.artist,
    work: post.work,
    rating: visibleRating(post) ?? { verdict: null, skips: null },
    cover: postCover(post),
    live: post.category === "live" ? post.live : undefined,
    format: post.category === "review" ? reviewFormat(post) ?? "song" : undefined,
  });
  const writing = byNewest(written.filter((post) => post.category !== "listicles").map(fromPost));
  const rounds = byNewest([
    ...listicles.map((piece) => ({
      slug: piece.slug,
      href: piece.path,
      title: piece.title,
      dek: piece.dek,
      category: "listicles" as const,
      date: piece.date,
      artist: piece.tracks[0].artist,
      work: piece.tracks[0].title,
      rating: { verdict: "ON REPEAT" as const, skips: null },
      cover: coverFromUri(piece.tracks[0].uri),
    })),
    ...written.filter((post) => post.category === "listicles").map(fromPost),
  ]);
  const posts: FeedEntry[] = [...writing, ...rounds];

  return (
    <div className="page">
      <p className="kicker">2026, still open</p>
      <h1 className="page-title">Reviews and opinions</h1>
      <p className="lede">
        Albums and EPs, songs, live shows, and the essays. The Best Ofs stay in All, and on their own page. A stamp
        shows on a song, album, or EP. The keeper line is only for an album or EP. Did I miss your favorite? I
        probably did. Sorry!
      </p>
      <ReviewFeed posts={posts} />
      <VerdictKey />
    </div>
  );
}
