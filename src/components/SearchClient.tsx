"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatStamp } from "@/lib/format";
import type { SearchHit, SearchSection } from "@/lib/search";

const SUGGESTIONS = ["Grace Ives", "Tegan and Sara", "St. Vincent", "Portland", "Fiona Apple", "Sasquatch"];

const TABS: { id: "all" | SearchSection; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "article", label: "Articles" },
  { id: "playlist", label: "Playlists & Best Of" },
  { id: "song", label: "On Rotation" },
  { id: "archive", label: "Archive" },
  { id: "video", label: "Videos" },
];

export function SearchClient({ initialQuery, hits }: { initialQuery: string; hits: SearchHit[] }) {
  const router = useRouter();
  const [input, setInput] = useState(initialQuery);
  const [section, setSection] = useState<"all" | SearchSection>("all");

  const counts = useMemo(() => {
    const map: Record<"all" | SearchSection, number> = {
      all: hits.length,
      article: 0,
      playlist: 0,
      song: 0,
      video: 0,
      archive: 0,
    };
    for (const hit of hits) map[hit.section] += 1;
    return map;
  }, [hits]);

  const visible = useMemo(
    () => (section === "all" ? hits : hits.filter((hit) => hit.section === section)),
    [hits, section],
  );

  function submitQuery(next: string) {
    const cleaned = next.trim();
    setSection("all");
    router.push(cleaned ? `/search?q=${encodeURIComponent(cleaned)}` : "/search");
  }

  return (
    <div className="shelf">
      <form
        className="search-page-form"
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          submitQuery(input);
        }}
      >
        <label className="sr-only" htmlFor="site-search-input">
          Search No Shuffle
        </label>
        <input
          id="site-search-input"
          type="search"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Search artists, reviews, playlists, songs, or 2009-2012 archive..."
          autoFocus={!initialQuery}
        />
        <button type="submit" className="solid">
          Search
        </button>
      </form>

      {!initialQuery ? (
        <div className="search-suggestions">
          <p className="kicker">Try searching for</p>
          <div className="filter-row">
            {SUGGESTIONS.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => {
                  setInput(term);
                  submitQuery(term);
                }}
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="filter-row" role="toolbar" aria-label="Filter search results">
            {TABS.filter((tab) => tab.id === "all" || counts[tab.id] > 0).map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={section === tab.id}
                onClick={() => setSection(tab.id)}
              >
                {tab.label} ({counts[tab.id]})
              </button>
            ))}
          </div>

          <p className="hint search-summary">
            {hits.length === 0
              ? `Nothing matched “${initialQuery}”. Try an artist name, song title, or year.`
              : `Showing ${visible.length} ${visible.length === 1 ? "result" : "results"} for “${initialQuery}”.`}
          </p>

          {visible.length > 0 ? (
            <ol className="search-results">
              {visible.map((hit) => (
                <li key={hit.id} className="search-hit">
                  <div className="search-hit-meta">
                    <span className="search-badge">{hit.badge}</span>
                    {hit.date && /^\d{4}-\d{2}-\d{2}$/.test(hit.date) ? (
                      <span className="search-date">{formatStamp(hit.date)}</span>
                    ) : null}
                  </div>
                  <h2>
                    <Link href={hit.href}>{hit.title}</Link>
                  </h2>
                  {hit.subtitle ? <p className="byline">{hit.subtitle}</p> : null}
                  {hit.snippet ? <p className="search-snippet">{hit.snippet}</p> : null}
                </li>
              ))}
            </ol>
          ) : null}
        </>
      )}
    </div>
  );
}
