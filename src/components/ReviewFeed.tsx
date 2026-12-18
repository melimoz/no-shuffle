"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Rating } from "./Rating";
import type { Category, Post } from "@/lib/content";

const FILTERS: { id: "all" | Category; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "review", label: "Reviews" },
  { id: "opinion", label: "Opinion" },
  { id: "throwback", label: "Throwbacks" },
  { id: "liners", label: "Liner's Notes" },
];

const LABELS: Record<Category, string> = {
  review: "Review",
  opinion: "Opinion",
  throwback: "Throwback",
  liners: "Liner's Notes",
};
import { formatStamp } from "@/lib/format";

export function ReviewFeed({ posts }: { posts: Post[] }) {
  const [filter, setFilter] = useState<"all" | Category>("all");
  const visible = useMemo(
    () => (filter === "all" ? posts : posts.filter((post) => post.category === filter)),
    [filter, posts],
  );

  return (
    <div className="feed">
      <div className="filter-row" role="toolbar" aria-label="Filter the stack">
        {FILTERS.map((category) => (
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
        <p className="empty">Nothing in that tray. The rest of the stack is still on the table.</p>
      ) : (
        <div className="card-grid">
          {visible.map((post) => (
            <article key={post.slug} className="card">
              <p className="kicker">
                {LABELS[post.category]} · {formatStamp(post.date)}
              </p>
              <h2>
                <Link href={`/reviews/${post.slug}`}>{post.title}</Link>
              </h2>
              <p className="byline">
                {post.artist} — {post.work}
              </p>
              <p>{post.dek}</p>
              <div className="card-foot">
                <Rating rating={post.rating} compact />
                <Link className="text-link" href={`/reviews/${post.slug}`}>
                  Read it
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
