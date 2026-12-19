import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageIntro } from "@/components/PageIntro";
import { PieceBadge } from "@/components/PieceBadge";
import { Rating } from "@/components/Rating";
import { Sleeve } from "@/components/Sleeve";
import { pieceMark, postCover, visibleRating } from "@/lib/content";
import { formatLiveLine, formatStamp } from "@/lib/format";
import { itemsForTag } from "@/lib/tag-index";

export const dynamic = "force-dynamic";
export const dynamicParams = true;

export async function generateMetadata({ params }: { params: Promise<{ tag: string }> }): Promise<Metadata> {
  const { tag } = await params;
  const bundle = await itemsForTag(tag);
  if (!bundle) return { title: "Tag not found" };
  return {
    title: `${bundle.label} · Tags`,
    description: `${bundle.total} ${bundle.total === 1 ? "piece" : "pieces"} tagged ${bundle.label} on No Shuffle.`,
    alternates: { canonical: `/tags/${encodeURIComponent(bundle.slug)}` },
  };
}

export default async function TagDetailPage({ params }: { params: Promise<{ tag: string }> }) {
  const { tag } = await params;
  const bundle = await itemsForTag(tag);
  if (!bundle) notFound();

  const summary = `${bundle.total} ${bundle.total === 1 ? "piece" : "pieces"} filed under ${bundle.label}.`;

  return (
    <div className="page">
      <PageIntro kicker="Tag" title={bundle.label} lede={summary} />
      <p className="tag-back-row">
        <Link href="/tags">Browse all tags</Link>
      </p>

      {bundle.posts.length > 0 ? (
        <section className="tag-section" aria-labelledby="tag-posts-heading">
          <div className="section-head">
            <h2 id="tag-posts-heading">Reviews &amp; Writing</h2>
            <span className="hint">
              {bundle.posts.length} {bundle.posts.length === 1 ? "piece" : "pieces"}
            </span>
          </div>
          <div className="grid">
            {bundle.posts.map((post) => {
              const cover = postCover(post);
              const rating = visibleRating(post);
              const liveLine = post.category === "live" && post.live ? formatLiveLine(post.live) : "";
              return (
                <article key={post.slug} className="card">
                  {cover ? <Sleeve src={cover} alt={[post.artist, post.work].filter(Boolean).join(" - ") || post.title} /> : null}
                  <p className="piece-row">
                    <PieceBadge mark={pieceMark(post)} />
                    <span className="piece-when">{formatStamp(post.date)}</span>
                  </p>
                  {liveLine ? <p className="live-meta">{liveLine}</p> : null}
                  <h3>
                    <Link href={`/reviews/${post.slug}`}>{post.title}</Link>
                  </h3>
                  <p>{post.dek}</p>
                  {rating ? <Rating rating={rating} compact /> : null}
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      {bundle.songs.length > 0 ? (
        <section className="tag-section" aria-labelledby="tag-songs-heading">
          <div className="section-head">
            <h2 id="tag-songs-heading">Songs of the Day</h2>
            <span className="hint">
              {bundle.songs.length} {bundle.songs.length === 1 ? "song" : "songs"}
            </span>
          </div>
          <ol className="shelf-list">
            {bundle.songs.map(({ song, href, dateLabel }) => (
              <li key={`${song.spotifyId}-${dateLabel}`}>
                <Link href={href}>
                  <span>{/^\d{4}-\d{2}-\d{2}$/.test(dateLabel) ? formatStamp(dateLabel) : dateLabel}</span>
                  <strong>{song.title}</strong>
                  <em>
                    {song.artist} · {song.list}
                  </em>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {bundle.archive.length > 0 ? (
        <section className="tag-section" aria-labelledby="tag-archive-heading">
          <div className="section-head">
            <h2 id="tag-archive-heading">The Shizz Archive</h2>
            <span className="hint">
              {bundle.archive.length} {bundle.archive.length === 1 ? "post" : "posts"}
            </span>
          </div>
          <ol className="shelf-list">
            {bundle.archive.map((post) => (
              <li key={post.slug}>
                <Link href={`/archive/${encodeURIComponent(post.slug)}`}>
                  <span>{formatStamp(post.date)}</span>
                  <strong>{post.title}</strong>
                  <em>{post.categories.map((category) => category.name).join(" · ") || "Archive"}</em>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ) : null}
    </div>
  );
}
