import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AuthorByline } from "@/components/AuthorByline";
import { CommentThread } from "@/components/CommentThread";
import { Player } from "@/components/Player";
import { Rating } from "@/components/Rating";
import { RichText } from "@/components/RichText";
import { LiveFrame, Sleeve } from "@/components/Sleeve";
import { PHOTOS, coverFor } from "@/lib/artwork";
import { AUTHOR } from "@/lib/author";
import { pieceMark, POSTS, readingMinutes, reviewFormat } from "@/lib/content";
import { publishedNeighbors, publishedPost } from "@/lib/published";
import { readerScale } from "@/lib/comment-types";
import { mediaLinks } from "@/lib/embeds";
import { visibleRating } from "@/lib/content";
import { formatLiveLine, formatStamp } from "@/lib/format";
import { PieceBadge } from "@/components/PieceBadge";

export function generateStaticParams() {
  return POSTS.map((post) => ({ slug: post.slug }));
}

export const dynamic = "force-dynamic";
export const dynamicParams = true;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await publishedPost(slug);
  return {
    title: post?.title ?? "That one isn’t here",
    description: post?.dek,
  };
}

export default async function ReviewPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await publishedPost(slug);
  if (!post) notFound();
  const { newer, older } = await publishedNeighbors(slug);
  const media = post.media ? mediaLinks(post.media) : null;
  const cover = coverFor(post.media?.spotifyId);

  return (
    <article className="page">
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
            {post.category === "live" && post.live?.image ? (
              <img
                className="live-photo"
                src={post.live.image}
                alt={post.live.venue ? `${post.artist} live at ${post.live.venue}` : `${post.artist} live`}
              />
            ) : cover ? (
              <Sleeve src={cover} alt={`${post.artist} - ${post.work}`} />
            ) : null}
            <div>
              <h1 className="page-title">{post.title}</h1>
              {post.category === "live" && post.live ? <p className="live-meta">{formatLiveLine(post.live)}</p> : null}
              <p className="lede">{post.dek}</p>
              <p className="byline">
                {post.artist} - {post.work}
              </p>
              <AuthorByline />
            </div>
          </div>
          {media ? <Player title={media.title} kind={media.kind} spotify={media.spotify} apple={media.apple} eager /> : null}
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
          <p className="kicker">Tags</p>
          <ul>
            {post.tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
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
