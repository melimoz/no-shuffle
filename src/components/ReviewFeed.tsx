"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { pieceMark, type FeedEntry, type ReviewFormat } from "@/lib/content";
import { formatLiveLine, formatStamp } from "@/lib/format";
import { PieceBadge } from "./PieceBadge";
import { Rating } from "./Rating";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "albums", label: "Albums" },
  { id: "songs", label: "Songs" },
  { id: "live", label: "Live" },
  { id: "news", label: "News" },
  { id: "writing", label: "Essays & Opinions" },
] as const;

type ReviewFilter = (typeof FILTERS)[number]["id"];

function matches(post: FeedEntry, filter: ReviewFilter) {
  if (filter === "all") return true;
  if (filter === "live") return post.category === "live";
  if (filter === "news") return post.category === "news";
  if (filter === "writing") return post.category === "essays" || post.category === "opinion";
  const format: ReviewFormat = post.format ?? "song";
  if (filter === "albums") return post.category === "review" && (format === "album" || format === "ep");
  return post.category === "review" && format === "song";
}

const EMPTY: Record<Exclude<ReviewFilter, "all">, string> = {
  albums: "No album or EP reviews yet.",
  songs: "No song reviews yet.",
  live: "No live show reviews yet.",
  news: "No news yet.",
  writing: "No essays or opinions yet.",
};

export function ReviewFeed({ posts }: { posts: FeedEntry[] }) {
  const [filter, setFilter] = useState<ReviewFilter>("all");
  const visible = useMemo(() => posts.filter((post) => matches(post, filter)), [filter, posts]);

  return (
    <div className="feed">
      <div className="filter-row" role="toolbar" aria-label="Filter the reviews">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={filter === item.id}
            onClick={() => setFilter(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {visible.length === 0 ? (
        <p className="empty">{filter === "all" ? "Nothing in that tray. The other ones are still there." : EMPTY[filter]}</p>
      ) : (
        <div className="card-grid">
          {visible.map((post) => {
            const href = post.href ?? `/reviews/${post.slug}`;
            const mark = pieceMark(post);
            const isReview = post.category === "review";
            const isLive = post.category === "live";
            const liveLine = isLive && post.live ? formatLiveLine(post.live) : "";
            const newsLine =
              post.category === "news" && post.news
                ? [post.news.keyDate, post.news.labelOrTour].filter(Boolean).join(" · ")
                : "";
            const byline = [post.artist, post.work].filter(Boolean).join(" - ");
            const rawPos = (post as FeedEntry & { coverPosition?: string }).coverPosition;
            const objectPosition =
              !isReview && typeof rawPos === "string" && rawPos.trim()
                ? rawPos.trim()
                : isLive
                  ? "center 15%"
                  : "center";

            return (
              <article key={post.slug} className={mark.record ? "card is-record" : "card"}>
                {post.cover ? (
                  <Link
                    href={href}
                    aria-label={post.title}
                    style={{
                      position: "relative",
                      display: "block",
                      width: "100%",
                      aspectRatio: "16 / 10",
                      overflow: "hidden",
                      marginBottom: "0.85rem",
                      background: isReview ? "#061a12" : "transparent",
                      border: "1px solid rgba(0, 0, 0, 0.12)",
                    }}
                  >
                    {isReview ? (
                      <img
                        src={post.cover}
                        alt=""
                        aria-hidden="true"
                        style={{
                          position: "absolute",
                          inset: 0,
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          transform: "scale(1.12)",
                          filter: "blur(18px) brightness(0.75)",
                          pointerEvents: "none",
                        }}
                      />
                    ) : null}
                    <img
                      src={post.cover}
                      alt={byline || post.title}
                      style={{
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        height: "100%",
                        objectFit: isReview ? "contain" : "cover",
                        objectPosition: isReview ? "center" : objectPosition,
                        display: "block",
                      }}
                    />
                  </Link>
                ) : null}
                <p className="piece-row">
                  <PieceBadge mark={mark} />
                  <span className="piece-when">{formatStamp(post.date)}</span>
                </p>
                <h2>
                  <Link href={href}>{post.title}</Link>
                </h2>
                {byline ? <p className="byline">{byline}</p> : null}
                {liveLine ? <p className="live-meta">{liveLine}</p> : null}
                {newsLine ? <p className="live-meta">{newsLine}</p> : null}
                <p>{post.dek}</p>
                <div className="card-foot">
                  {post.category === "review" || (isLive && post.rating.verdict) ? (
                    <Rating rating={post.rating} compact />
                  ) : null}
                  <Link className="text-link" href={href}>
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
