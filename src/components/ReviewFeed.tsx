"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CATEGORIES, CATEGORY_LABEL, type Category, type FeedEntry } from "@/lib/content";
import { formatStamp } from "@/lib/format";
import { LiveMark } from "./LiveMark";
import { Rating } from "./Rating";
import { Sleeve } from "./Sleeve";

export function ReviewFeed({ posts }: { posts: FeedEntry[] }) {
  const [filter, setFilter] = useState<"all" | Category>("all");
  const visible = useMemo(
    () => (filter === "all" ? posts : posts.filter((post) => post.category === filter)),
    [filter, posts],
  );

  return (
    <div className="feed">
      <div className="filter-row" role="toolbar" aria-label="Filter the reviews">
        {CATEGORIES.map((category) => (
          <button
            key={category.id}
            type="button"
            aria-pressed={filter === category.id}
            onClick={() => setFilter(category.id)}
          >
            {category.label}
          </button>
        ))}
      </div>
      {visible.length === 0 ? (
        <p className="empty">
          {filter === "live" ? "No live show reviews yet." : "Nothing in that tray. The other ones are still there."}
        </p>
      ) : (
        <div className="card-grid">
          {visible.map((post) => {
            const href = post.href ?? `/reviews/${post.slug}`;
            return (
              <article key={post.slug} className="card">
                {post.cover ? <Sleeve src={post.cover} alt={`${post.artist} - ${post.work}`} /> : null}
                {post.category === "live" && post.live ? (
                  <LiveMark show={post.live} />
                ) : (
                  <p className="kicker">
                    {CATEGORY_LABEL[post.category]} · {formatStamp(post.date)}
                  </p>
                )}
                <h2>
                  <Link href={href}>{post.title}</Link>
                </h2>
                <p className="byline">
                  {post.artist} - {post.work}
                </p>
                <p>{post.dek}</p>
                <div className="card-foot">
                  {post.category === "review" || (post.category === "live" && post.rating.verdict) ? (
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
