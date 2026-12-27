import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { ReviewFeed } from "@/components/ReviewFeed";
import { VerdictKey } from "@/components/VerdictKey";
import { coverFromUri } from "@/lib/artwork";
import { postCover, reviewFormat, visibleRating, type FeedEntry } from "@/lib/content";
import { byNewest } from "@/lib/order";
import { publishedListicles, publishedPosts, publishedSiteSettings } from "@/lib/published";

export const metadata: Metadata = {
  title: "Reviews, News & Opinions · Albums, Portland Shows & Essays",
  description: "Album, EP, and song reviews, Portland live show recaps, music news, essays, and indie music opinions from No Shuffle.",
  alternates: { canonical: "/reviews" },
};

export const dynamic = "force-dynamic";

export default async function ReviewsPage() {
  const settings = await publishedSiteSettings();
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
    news: post.category === "news" ? post.news : undefined,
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
      artist: piece.tracks[0]?.artist ?? "",
      work: piece.tracks[0]?.title ?? "",
      rating: { verdict: "ON REPEAT" as const, skips: null },
      cover: piece.cover ?? coverFromUri(piece.tracks[0]?.uri),
    })),
    ...written.filter((post) => post.category === "listicles").map(fromPost),
  ]);
  const posts: FeedEntry[] = [...writing, ...rounds];

  return (
    <div className="page">
      <PageIntro kicker={settings.reviewsKicker} title={settings.reviewsTitle} lede={settings.reviewsIntro} />
      <p style={{ margin: "-0.75rem 0 1.25rem", fontSize: "0.9rem" }}>
        <a href="#stamps" style={{ color: "var(--moss-deep)", fontWeight: 600 }}>
          How the stamps work ↓
        </a>
      </p>
      <ReviewFeed posts={posts} />
      <div id="stamps" style={{ scrollMarginTop: "1.5rem" }}>
        <VerdictKey kicker={settings.scaleKicker} note={settings.scaleNote} />
      </div>
    </div>
  );
}
