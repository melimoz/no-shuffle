"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

export type ArtistDirectoryItem = {
  slug: string;
  name: string;
  total: number;
  latestDate?: string | null;
  date?: string | null;
  updatedAt?: string | null;
};

const ALPHABET = [
  "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M",
  "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z", "#",
];

function firstBucket(name: string) {
  const cleaned = name.trim().replace(/^the\s+/i, "");
  const char = cleaned.charAt(0).toUpperCase();
  return /^[A-Z]$/.test(char) ? char : "#";
}

function sortTimestamp(artist: ArtistDirectoryItem) {
  const raw = artist.latestDate || artist.date || artist.updatedAt || "";
  return raw ? String(raw) : "";
}

export function ArtistDirectory({ artists }: { artists: ArtistDirectoryItem[] }) {
  const [query, setQuery] = useState("");
  const [activeLetter, setActiveLetter] = useState<string>("ALL");

  const mostFeatured = useMemo(() => {
    return [...artists]
      .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name))
      .slice(0, 12);
  }, [artists]);

  const recentlyAdded = useMemo(() => {
    const withDates = artists.filter((artist) => sortTimestamp(artist));
    if (withDates.length > 0) {
      return [...withDates]
        .sort((a, b) => sortTimestamp(b).localeCompare(sortTimestamp(a)))
        .slice(0, 12);
    }
    return artists.slice(0, 12);
  }, [artists]);

  const letterCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const artist of artists) {
      const bucket = firstBucket(artist.name);
      counts.set(bucket, (counts.get(bucket) ?? 0) + 1);
    }
    return counts;
  }, [artists]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return [...artists]
      .filter((artist) => {
        if (activeLetter !== "ALL" && firstBucket(artist.name) !== activeLetter) return false;
        if (!needle) return true;
        return artist.name.toLowerCase().includes(needle);
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [artists, query, activeLetter]);

  const grouped = useMemo(() => {
    const map = new Map<string, ArtistDirectoryItem[]>();
    for (const artist of filtered) {
      const bucket = firstBucket(artist.name);
      const list = map.get(bucket) ?? [];
      list.push(artist);
      map.set(bucket, list);
    }
    return ALPHABET.filter((letter) => map.has(letter)).map((letter) => ({
      letter,
      items: map.get(letter) ?? [],
    }));
  }, [filtered]);

  return (
    <div style={{ marginTop: "1.5rem", display: "flex", flexDirection: "column", gap: "2rem" }}>
      {/* Highlights: Most Featured & Recently Added */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: "1.25rem",
        }}
      >
        <section
          aria-labelledby="most-featured-heading"
          style={{
            border: "1px solid rgba(15, 91, 63, 0.16)",
            padding: "1rem 1.1rem",
            background: "rgba(255, 255, 255, 0.65)",
          }}
        >
          <p
            id="most-featured-heading"
            style={{
              fontFamily: "var(--mono)",
              fontSize: "0.72rem",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "var(--moss-deep)",
              margin: "0 0 0.75rem",
            }}
          >
            Most featured
          </p>
          <ul
            className="stickers"
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "0.45rem",
              listStyle: "none",
              padding: 0,
              margin: 0,
            }}
          >
            {mostFeatured.map((artist) => (
              <li key={artist.slug}>
                <Link href={`/artists/${artist.slug}`}>
                  {artist.name}
                  {artist.total > 1 ? ` · ${artist.total}` : ""}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="recently-added-heading"
          style={{
            border: "1px solid rgba(15, 91, 63, 0.16)",
            padding: "1rem 1.1rem",
            background: "rgba(255, 255, 255, 0.65)",
          }}
        >
          <p
            id="recently-added-heading"
            style={{
              fontFamily: "var(--mono)",
              fontSize: "0.72rem",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "var(--moss-deep)",
              margin: "0 0 0.75rem",
            }}
          >
            Recently added
          </p>
          <ul
            className="stickers"
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "0.45rem",
              listStyle: "none",
              padding: 0,
              margin: 0,
            }}
          >
            {recentlyAdded.map((artist) => (
              <li key={artist.slug}>
                <Link href={`/artists/${artist.slug}`}>
                  {artist.name}
                  {artist.total > 1 ? ` · ${artist.total}` : ""}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Search & A-Z Filter Bar */}
      <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.75rem",
          }}
        >
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search artist name..."
            aria-label="Search artists"
            style={{
              flex: "1 1 260px",
              maxWidth: "420px",
              padding: "0.55rem 0.75rem",
              border: "1px solid rgba(15, 91, 63, 0.28)",
              background: "#ffffff",
              fontFamily: "var(--mono)",
              fontSize: "0.82rem",
            }}
          />
          <span
            style={{
              fontFamily: "var(--mono)",
              fontSize: "0.72rem",
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              opacity: 0.7,
            }}
          >
            Showing {filtered.length} of {artists.length}
          </span>
        </div>

        <nav
          aria-label="Filter artists by letter"
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "0.3rem",
          }}
        >
          <button
            type="button"
            onClick={() => setActiveLetter("ALL")}
            aria-pressed={activeLetter === "ALL"}
            style={{
              padding: "0.3rem 0.55rem",
              border: "1px solid rgba(15, 91, 63, 0.28)",
              background: activeLetter === "ALL" ? "var(--moss-deep, #0f5b3f)" : "transparent",
              color: activeLetter === "ALL" ? "#f7f4ee" : "inherit",
              fontFamily: "var(--mono)",
              fontSize: "0.7rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            ALL
          </button>
          {ALPHABET.map((letter) => {
            const count = letterCounts.get(letter) ?? 0;
            const active = activeLetter === letter;
            return (
              <button
                key={letter}
                type="button"
                disabled={count === 0}
                onClick={() => setActiveLetter(active ? "ALL" : letter)}
                aria-pressed={active}
                style={{
                  padding: "0.3rem 0.48rem",
                  border: "1px solid rgba(15, 91, 63, 0.22)",
                  background: active ? "var(--moss-deep, #0f5b3f)" : "transparent",
                  color: active ? "#f7f4ee" : "inherit",
                  opacity: count === 0 ? 0.35 : 1,
                  fontFamily: "var(--mono)",
                  fontSize: "0.7rem",
                  fontWeight: 600,
                  cursor: count === 0 ? "default" : "pointer",
                }}
              >
                {letter}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Grouped A-Z Directory */}
      {grouped.length === 0 ? (
        <p className="hint">No artists match that search.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {grouped.map((group) => (
            <section key={group.letter} id={`letter-${group.letter}`}>
              <h2
                style={{
                  fontFamily: "var(--mono)",
                  fontSize: "0.85rem",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  color: "var(--moss-deep)",
                  borderBottom: "1px solid rgba(15, 91, 63, 0.16)",
                  paddingBottom: "0.35rem",
                  margin: "0 0 0.75rem",
                }}
              >
                {group.letter}
              </h2>
              <ul
                className="stickers"
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "0.5rem",
                  listStyle: "none",
                  padding: 0,
                  margin: 0,
                }}
              >
                {group.items.map((artist) => (
                  <li key={artist.slug}>
                    <Link href={`/artists/${artist.slug}`}>
                      {artist.name}
                      {artist.total > 1 ? ` · ${artist.total}` : ""}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
