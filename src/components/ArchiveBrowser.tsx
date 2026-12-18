"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { formatStamp } from "@/lib/format";

type Row = {
  slug: string;
  title: string;
  date: string;
  categories: { name: string; slug: string }[];
  text: string;
};

export function ArchiveBrowser({ posts, years, categories }: { posts: Row[]; years: string[]; categories: { slug: string; name: string }[] }) {
  const [year, setYear] = useState("all");
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (year !== "all" && !post.date.startsWith(year)) return false;
      if (category !== "all" && !post.categories.some((item) => item.slug === category)) return false;
      if (!needle) return true;
      const hay = `${post.title} ${post.categories.map((item) => item.name).join(" ")} ${post.text}`.toLowerCase();
      return hay.includes(needle);
    });
  }, [posts, year, category, query]);

  return (
    <div className="shelf">
      <div className="filter-row" role="toolbar" aria-label="Filter by year">
        <button type="button" aria-pressed={year === "all"} onClick={() => setYear("all")}>
          All
        </button>
        {years.map((item) => (
          <button key={item} type="button" aria-pressed={year === item} onClick={() => setYear(item)}>
            {item}
          </button>
        ))}
      </div>
      <div className="browse-bar">
        <label htmlFor="archive-category">Category</label>
        <select id="archive-category" value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="all">All categories</option>
          {categories.map((item) => (
            <option key={item.slug} value={item.slug}>
              {item.name}
            </option>
          ))}
        </select>
        <label htmlFor="archive-search">Search</label>
        <input
          id="archive-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="A song, a rant, a meme..."
        />
      </div>
      <p className="hint">{visible.length === 1 ? "1 post" : `${visible.length} posts`}</p>
      {visible.length === 0 ? (
        <p className="empty">Nothing in that drawer. Try another year, or I probably just never wrote it. Sorry!</p>
      ) : (
        <ol className="shelf-list">
          {visible.map((post) => (
            <li key={post.slug}>
              <Link href={`/archive/${post.slug}`}>
                <span>{formatStamp(post.date)}</span>
                <strong>{post.title}</strong>
                <em>{post.categories.map((item) => item.name).join(" · ") || "Uncategorized"}</em>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
