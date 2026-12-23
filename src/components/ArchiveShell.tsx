"use client";

import { useEffect, useState } from "react";
import { ArchiveBrowser } from "./ArchiveBrowser";
import { MonthlyMixes, type MonthlyMix } from "./MonthlyMixes";

type Row = {
  slug: string;
  title: string;
  date: string;
  categories: { name: string; slug: string }[];
  text: string;
};

export function ArchiveShell({
  posts,
  years,
  categories,
  mixes,
}: {
  posts: Row[];
  years: string[];
  categories: { slug: string; name: string }[];
  mixes: MonthlyMix[];
}) {
  const [tab, setTab] = useState<"posts" | "mixes">(mixes.length ? "mixes" : "posts");
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("tab") === "posts") setTab("posts");
    else if (params.get("tab") === "mixes" && mixes.length) setTab("mixes");
  }, [mixes.length]);
  const minYear = mixes.length ? Math.min(...mixes.map((m) => m.year)) : 2006;
  const maxYear = mixes.length ? Math.max(...mixes.map((m) => m.year)) : 2012;
  const postYears = posts.map((p) => Number(p.date.slice(0, 4))).filter((y) => !Number.isNaN(y));
  const postsMinYear = postYears.length ? Math.min(...postYears) : 2009;
  const postsMaxYear = postYears.length ? Math.max(...postYears) : 2012;

  return (
    <>
      <div className="archive-tabs" role="tablist" aria-label="Archive sections">
        {mixes.length ? (
          <button
            type="button"
            role="tab"
            aria-selected={tab === "mixes"}
            onClick={() => setTab("mixes")}
          >
            Monthly Mixes ({minYear}-{maxYear}) · {mixes.length}
          </button>
        ) : null}
        <button
          type="button"
          role="tab"
          aria-selected={tab === "posts"}
          onClick={() => setTab("posts")}
        >
          Posts ({postsMinYear}-{postsMaxYear}) · {posts.length}
        </button>
      </div>
      {tab === "mixes" && mixes.length ? (
        <MonthlyMixes mixes={mixes} />
      ) : (
        <ArchiveBrowser posts={posts} years={years} categories={categories} />
      )}
    </>
  );
}
