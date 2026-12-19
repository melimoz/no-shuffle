import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AuthorByline } from "@/components/AuthorByline";
import { CommentThread } from "@/components/CommentThread";
import { Player } from "@/components/Player";
import { Rating } from "@/components/Rating";
import { RichText } from "@/components/RichText";
import { LiveFrame, Sleeve } from "@/components/Sleeve";
import { PHOTOS } from "@/lib/artwork";
import { AUTHOR } from "@/lib/author";
import { pieceMark, postCover, POSTS, readingMinutes, reviewFormat, visibleRating } from "@/lib/content";
import { publishedNeighbors, publishedPost } from "@/lib/published";
import { readerScale } from "@/lib/comment-types";
import { mediaLinks } from "@/lib/embeds";
import { formatStamp } from "@/lib/format";
import { PieceBadge } from "@/components/PieceBadge";
import { TagList } from "@/components/TagList";

import { SITE_NAME, SITE_ORIGIN } from "@/lib/site";

export function generateStaticParams() {
  return POSTS.map((post) => ({ slug: post.slug }));
}

export const dynamic = "force-dynamic";
export const dynamicParams = true;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await publishedPost(slug);
  if (!post) return { title: "That one isn’t here" };
  const cover = postCover(post);
  const url = `${SITE_ORIGIN}/reviews/${post.slug}`;
  return {
    title: post.title,
    description: post.dek,
    alternates: { canonical: `/reviews/${post.slug}` },
    openGraph: {
      type: "article",
      url,
      title: post.title,
      description: post.dek,
      publishedTime: post.date,
      authors: [AUTHOR],
      images: cover ? [{ url: cover, alt: [post.artist, post.work].filter(Boolean).join(" - ") || post.title }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.dek,
      images: cover ? [cover] : undefined,
    },
  };
}

export default async function ReviewPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await publishedPost(slug);
  if (!post) notFound();
  const { newer, older } = await publishedNeighbors(slug);
  const media = post.media ? mediaLinks(post.media) : null;
  const cover = postCover(post);
  const bylineLabel = [post.artist, post.work].filter(Boolean).join(" - ");
  const isLive = post.category === "live";
  const showDateFormatted =
    post.live?.showDate && /^\d{4}-\d{2}-\d{2}$/.test(post.live.showDate) ? formatStamp(post.live.showDate) : "";
  const hasShowBill = Boolean(
    isLive &&
      post.live &&
      (post.live.venue || post.live.city || showDateFormatted || post.live.opener),
  );
  const hasLiveCredit = Boolean(
    isLive && post.live?.image && (post.live.imageCredit || post.live.imageLicense || post.live.imagePage),
  );
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.dek,
    datePublished: post.date,
    author: { "@type": "Person", name: AUTHOR, url: `${SITE_ORIGIN}/about` },
    publisher: { "@type": "Organization", name: SITE_NAME, url: `${SITE_ORIGIN}/` },
    mainEntityOfPage: `${SITE_ORIGIN}/reviews/${post.slug}`,
    image: cover ? [cover] : undefined,
    keywords: post.tags.join(", ") || undefined,
  }).replace(/</g, "\\u003c");

  return (
    <article className="page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <p className="piece-row">
        <PieceBadge mark={pieceMark(post)} />
        <span className="piece-when">
          <Link href="/reviews">Reviews</Link> · {AUTHOR} · {formatStamp(post.date)} · {readingMinutes(post)} min
        </span>
      </p>
      {post.category === "essays" ? <LiveFrame photo={PHOTOS.essay} /> : null}
      <div className="article-grid">
        <div>
          <div className={cover || post.live?.image ? "article-top" : undefined}>
            {isLive && post.live?.image ? (
              <figure className="live-figure">
                <img
                  className="live-photo"
                  src={post.live.image}
                  alt={post.live.venue ? `${post.artist} live at ${post.live.venue}` : `${post.artist} live`}
                />
                {hasLiveCredit ? (
                  <figcaption className="live-photo-credit">
                    {post.live.imageCredit ? <>Photo: {post.live.imageCredit}</> : "Artist photo"}
                    {post.live.imageLicense ? (
                      <>
                        {" · "}
                        {post.live.imageLicenseUrl ? (
                          <a href={post.live.imageLicenseUrl} target="_blank" rel="noopener noreferrer">
                            {post.live.imageLicense}
                          </a>
                        ) : (
                          post.live.imageLicense
                        )}
                      </>
                    ) : null}
                    {post.live.imagePage ? (
                      <>
                        {" · "}
                        <a href={post.live.imagePage} target="_blank" rel="noopener noreferrer">
                          Source
                        </a>
                      </>
                    ) : null}
                  </figcaption>
                ) : null}
              </figure>
            ) : cover ? (
              <Sleeve src={cover} alt={bylineLabel || post.title} />
            ) : null}
            <div>
              <h1 className="page-title">{post.title}</h1>
              <p className="lede">{post.dek}</p>
              {bylineLabel ? <p className="byline">{bylineLabel}</p> : null}
              <AuthorByline />
            </div>
          </div>
          {hasShowBill && post.live ? (
            <section className="live-bill" aria-label="Show details">
              <div className="live-bill-head">
                <span className="live-bill-stamp">Show details</span>
                {post.artist ? <span className="live-bill-artist">{post.artist}</span> : null}
              </div>
              <dl className="live-bill-grid">
                {post.live.venue ? (
                  <div>
                    <dt>Venue</dt>
                    <dd>{post.live.venue}</dd>
                  </div>
                ) : null}
                {post.live.city ? (
                  <div>
                    <dt>City</dt>
                    <dd>{post.live.city}</dd>
                  </div>
                ) : null}
                {showDateFormatted ? (
                  <div>
                    <dt>Show date</dt>
                    <dd>
                      <time dateTime={post.live.showDate}>{showDateFormatted}</time>
                    </dd>
                  </div>
                ) : null}
                {post.live.opener ? (
                  <div>
                    <dt>Opener</dt>
                    <dd>{post.live.opener}</dd>
                  </div>
                ) : null}
              </dl>
            </section>
          ) : null}
          {media ? (
            isLive ? (
              <section className="live-setlist" aria-labelledby="live-setlist-heading">
                <h2 id="live-setlist-heading" className="setlist-heading">
                  {media.kind === "playlist" ? "Setlist" : "Listen"}
                </h2>
                <Player
                  title={media.title || (media.kind === "playlist" ? `${post.artist} setlist` : post.title)}
                  kind={media.kind}
                  spotify={media.spotify}
                  apple={media.apple}
                  bandcamp={media.bandcamp}
                  eager
                />
              </section>
            ) : (
              <Player
                title={media.title || post.title}
                kind={media.kind}
                spotify={media.spotify}
                apple={media.apple}
                bandcamp={media.bandcamp}
                eager
              />
            )
          ) : null}
          <div className="prose">
            {post.blocks.map((block, index) =>
              block.type === "quote" ? (
                <blockquote key={`${index}-${block.text.slice(0, 24)}`} className="pull">
                  <RichText text={block.text} />
                </blockquote>
              ) : (
                <p key={`${index}-${block.text.slice(0, 24)}`}>
                  <RichText text={block.text} />
                </p>
              ),
            )}
          </div>
        </div>
        <aside className="scrap side-card">
          {visibleRating(post) ? <Rating detail rating={visibleRating(post)!} /> : null}
          {post.tags.length ? (
            <>
              <p className="kicker">Tags</p>
              <TagList tags={post.tags} />
            </>
          ) : null}
        </aside>
      </div>
      <div className="more-row">
        {newer ? (
          <Link href={`/reviews/${newer.slug}`}>Newer · {newer.title}</Link>
        ) : (
          <Link href="/reviews">Back to the reviews</Link>
        )}
        {older ? <Link href={`/reviews/${older.slug}`}>Older · {older.title}</Link> : <span />}
      </div>
      <CommentThread
        target={`post:${post.slug}`}
        verdicts={post.category === "review" ? readerScale(reviewFormat(post) === "album" || reviewFormat(post) === "ep") : null}
      />
    </article>
  );
}
