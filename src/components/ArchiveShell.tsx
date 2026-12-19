"use client";

import { useState } from "react";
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
  const [tab, setTab] = useState<"posts" | "mixes">("posts");
  const minYear = mixes.length ? Math.min(...mixes.map((m) => m.year)) : 2006;
  const maxYear = mixes.length ? Math.max(...mixes.map((m) => m.year)) : 2012;

  return (
    <>
      <div className="archive-tabs" role="tablist" aria-label="Archive sections">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "posts"}
          onClick={() => setTab("posts")}
        >
          Posts (2009-2011) · {posts.length}
        </button>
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
      </div>
      {tab === "posts" ? (
        <ArchiveBrowser posts={posts} years={years} categories={categories} />
      ) : (
        <MonthlyMixes mixes={mixes} />
      )}
    </>
  );
}
