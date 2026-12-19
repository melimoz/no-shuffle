import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";
import { PieceBadge } from "@/components/PieceBadge";
import { Sleeve } from "@/components/Sleeve";
import { pieceMark, postCover } from "@/lib/content";
import { formatStamp } from "@/lib/format";
import { publishedPosts } from "@/lib/published";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "News",
  description: "Album announcements, tour dates, new singles, and dispatches from No Shuffle.",
  alternates: { canonical: "/news" },
};

export default async function NewsPage() {
  const posts = (await publishedPosts()).filter((post) => post.category === "news");

  return (
    <div className="page">
      <PageIntro
        kicker="Dispatches"
        title="News"
        lede="Album announcements, tour dates, new singles, and whatever else is worth clearing a calendar for."
      />
      <p className="tag-back-row">
        <Link href="/reviews">All reviews &amp; writing</Link>
      </p>
      {posts.length === 0 ? (
        <p className="empty">No news dispatches yet. Check back when somebody announces a record or a tour.</p>
      ) : (
        <div className="card-grid">
          {posts.map((post) => {
            const cover = postCover(post);
            const byline = [post.artist, post.work].filter(Boolean).join(" - ");
            const newsLine = post.news
              ? [post.news.keyDate, post.news.labelOrTour].filter(Boolean).join(" · ")
              : "";
            return (
              <article key={post.slug} className="card">
                {cover ? <Sleeve src={cover} alt={byline || post.title} /> : null}
                <p className="piece-row">
                  <PieceBadge mark={pieceMark(post)} />
                  <span className="piece-when">{formatStamp(post.date)}</span>
                </p>
                {newsLine ? <p className="live-meta">{newsLine}</p> : null}
                <h2>
                  <Link href={`/reviews/${post.slug}`}>{post.title}</Link>
                </h2>
                {byline ? <p className="byline">{byline}</p> : null}
                <p>{post.dek}</p>
                <div className="card-foot">
                  <Link className="text-link" href={`/reviews/${post.slug}`}>
                    Read it
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
