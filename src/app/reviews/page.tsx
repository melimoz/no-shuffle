import type { Metadata } from "next";
import { ReviewFeed } from "@/components/ReviewFeed";
import { VerdictKey } from "@/components/VerdictKey";
import { coverFor, coverFromUri } from "@/lib/artwork";
import { type FeedEntry } from "@/lib/content";
import { publishedListicles, publishedPosts } from "@/lib/published";

export const metadata: Metadata = {
  title: "Reviews",
  description: "2026 track reviews, opinions, essays, and the Best Ofs from No Shuffle.",
};

export const dynamic = "force-dynamic";

export default async function ReviewsPage() {
  const written = await publishedPosts();
  const listicles = await publishedListicles();
  const posts: FeedEntry[] = [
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
    ...written.map((post) => ({
      slug: post.slug,
      title: post.title,
      dek: post.dek,
      category: post.category,
      date: post.date,
      artist: post.artist,
      work: post.work,
      rating: post.rating,
      cover: coverFor(post.media?.spotifyId),
    })),
  ];

  return (
    <div className="page">
      <p className="kicker">2026, still open</p>
      <h1 className="page-title">Reviews and opinions</h1>
      <p className="lede">
        These are 2026 songs from Best of 2026 So Far, plus the year lists. The player on a review is the actual track.
        A stamp shows on a song, album, or EP. Essays, opinions, and the Best Ofs sit in the other trays. Did I miss
        your favorite? I probably did. Sorry!
      </p>
      <VerdictKey />
      <ReviewFeed posts={posts} />
    </div>
  );
}
