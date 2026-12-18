import type { Metadata } from "next";
import { ReviewFeed } from "@/components/ReviewFeed";
import { LISTICLE_FEED } from "@/lib/catalog";
import { POSTS } from "@/lib/content";

export const metadata: Metadata = {
  title: "Reviews",
  description: "2026 track reviews, opinions, essays, and listicles from Words and Guitar.",
};

export default function ReviewsPage() {
  return (
    <div className="page">
      <p className="kicker">The stack</p>
      <h1 className="page-title">Reviews and opinions</h1>
      <p className="lede">
        The reviews are 2026 tracks from Best of 2026 So Far. Real songs, the real Spotify page under each one. The
        stamp is the verdict. A single track does not get a skip count. Opinions, essays, and the ranked lists are in
        the other trays.
      </p>
      <ReviewFeed posts={[...LISTICLE_FEED, ...POSTS]} />
    </div>
  );
}
