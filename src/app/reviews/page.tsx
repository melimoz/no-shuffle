import type { Metadata } from "next";
import { ReviewFeed } from "@/components/ReviewFeed";
import { coverFor } from "@/lib/artwork";
import { LISTICLE_FEED } from "@/lib/catalog";
import { POSTS, type FeedEntry } from "@/lib/content";

export const metadata: Metadata = {
  title: "Reviews",
  description: "2026 track reviews, opinions, essays, and listicles from Words and Guitar.",
};

export default function ReviewsPage() {
  const posts: FeedEntry[] = [
    ...LISTICLE_FEED,
    ...POSTS.map((post) => ({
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
        These are 2026 songs from Best of 2026 So Far. The player is the actual track. The stamp is just me being
        decisive, and the skip count is how many times I bailed. On a single song that number is usually zero, because
        I already put it on the list. Opinions and the year lists are in the other trays. Did I miss your favorite?
        I probably did. Sorry!
      </p>
      <ReviewFeed posts={posts} />
    </div>
  );
}
