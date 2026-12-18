import type { Metadata } from "next";
import { ReviewFeed } from "@/components/ReviewFeed";
import { LISTICLE_FEED } from "@/lib/catalog";
import { POSTS } from "@/lib/content";

export const metadata: Metadata = {
  title: "Reviews",
  description: "Album reviews, opinions, throwbacks, essays, and listicles from Words and Guitar.",
};

export default function ReviewsPage() {
  return (
    <div className="page">
      <p className="kicker">The stack</p>
      <h1 className="page-title">Reviews and opinions</h1>
      <p className="lede">
        Album writes, arguments, throwbacks, essays, and the ranked lists. Filter the tray. Click through. The dub
        rating is how many copies I’d burn for a friend, out of eleven, because ten was cowardly.
      </p>
      <ReviewFeed posts={[...LISTICLE_FEED, ...POSTS]} />
    </div>
  );
}
