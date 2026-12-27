"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Player } from "./Player";
import { RichText } from "./RichText";
import { Sleeve } from "./Sleeve";
import { TagList } from "./TagList";
import { formatStamp } from "@/lib/format";
import type { PresentedSong } from "@/lib/content";
import type { ContentLink } from "@/lib/published";

const INITIAL_LIMIT = 15;

const SURPRISE_INTROS = [
  "Here’s something you might have missed.",
  "Pulled from the crate.",
  "Random spin from the archive.",
  "A good one to drop the needle on.",
  "No algorithm picked this, just a dice roll.",
];

const DECADE_LABEL_RE = /^'?\d{2}s$/i;

function decadeFromYear(year: string | undefined | null): string {
  if (!year) return "";
  const match = String(year).match(/^\d{4}$/);
  if (!match) return "";
  const num = Number(match[0]);
  const decade = Math.floor((num % 100) / 10) * 10;
  return `'${String(decade).padStart(2, "0")}s`;
}

function splitListLabels(raw: string | undefined | null): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0 && !DECADE_LABEL_RE.test(item));
}

function formatLinkLabel(link: ContentLink): string {
  const title = link.title.trim();
  const label = link.label.trim();
  if (!label) return title;
  const lowerTitle = title.toLowerCase();
  const lowerLabel = label.toLowerCase();
  if (lowerTitle.startsWith(lowerLabel)) return title;
  if (lowerLabel === "writing" && lowerTitle.startsWith("review:")) return title;
  return `${label}: ${title}`;
}

export function ArchiveList({
  songs,
  appearances = {},
}: {
  songs: PresentedSong[];
  appearances?: Record<string, ContentLink[]>;
}) {
  const [open, setOpen] = useState(songs[0]?.iso ?? "");
  const [query, setQuery] = useState("");
  const [listFilter, setListFilter] = useState("all");
  const [yearFilter, setYearFilter] = useState("all");
  const [decadeFilter, setDecadeFilter] = useState("all");
  const [limit, setLimit] = useState(INITIAL_LIMIT);
  const [surpriseNote, setSurpriseNote] = useState<{ iso: string; text: string } | null>(null);

  useEffect(() => {
    const iso = window.location.hash.replace(/^#/, "");
    if (iso && songs.some((song) => song.iso === iso)) {
      setOpen(iso);
      const targetIndex = songs.findIndex((song) => song.iso === iso);
      if (targetIndex >= INITIAL_LIMIT) {
        setLimit(targetIndex + 1);
      }
    }
  }, [songs]);

  const years = useMemo(() => {
    const set = new Set<string>();
    for (const song of songs) {
      if (song.year) set.add(song.year);
    }
    return [...set].sort((a, b) => b.localeCompare(a));
  }, [songs]);

  const decades = useMemo(() => {
    const map = new Map<string, number>();
    for (const song of songs) {
      const label = decadeFromYear(song.year);
      if (!label) continue;
      const numericYear = Number(song.year);
      const decadeStart = Math.floor(numericYear / 10) * 10;
      map.set(label, decadeStart);
    }
    return [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([label]) => label);
  }, [songs]);

  const lists = useMemo(() => {
    const set = new Set<string>();
    for (const song of songs) {
      for (const label of splitListLabels(song.list)) {
        set.add(label);
      }
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [songs]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return songs.filter((song) => {
      const songDecade = decadeFromYear(song.year);
      if (yearFilter !== "all" && song.year !== yearFilter) return false;
      if (decadeFilter !== "all" && songDecade !== decadeFilter) return false;
      if (listFilter !== "all" && !splitListLabels(song.list).includes(listFilter)) return false;
      if (!term) return true;
      const haystack = [
        song.title,
        song.artist,
        song.list,
        song.year,
        songDecade,
        ...song.tags,
        ...song.commentary,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(term);
    });
  }, [songs, query, listFilter, yearFilter, decadeFilter]);

  const isFiltering =
    query.trim().length > 0 ||
    listFilter !== "all" ||
    yearFilter !== "all" ||
    decadeFilter !== "all";
  const visible = isFiltering ? filtered : filtered.slice(0, limit);
  const hasMore = !isFiltering && filtered.length > limit;
  const todayIso = songs[0]?.iso ?? "";

  function clearFilters() {
    setQuery("");
    setListFilter("all");
    setYearFilter("all");
    setDecadeFilter("all");
    setSurpriseNote(null);
  }

  function pickRandomSong() {
    const pool = filtered.length > 0 ? filtered : songs;
    if (pool.length === 0) return;
    const candidates = pool.length > 1 ? pool.filter((song) => song.iso !== open) : pool;
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    if (!pick) return;

    const pickIndex = filtered.findIndex((song) => song.iso === pick.iso);
    if (!isFiltering && pickIndex >= limit) {
      setLimit(pickIndex + 1);
    }

    const intro = SURPRISE_INTROS[Math.floor(Math.random() * SURPRISE_INTROS.length)];
    setSurpriseNote({ iso: pick.iso, text: intro });
    setOpen(pick.iso);
    window.history.replaceState(null, "", `#${pick.iso}`);
    requestAnimationFrame(() => {
      document.getElementById(pick.iso)?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  return (
    <div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "0.75rem",
          marginBottom: "1.25rem",
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "0.75rem",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center", flex: "1 1 320px" }}>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search artist, title, list, or note..."
              aria-label="Search Song of the Day archive"
              style={{
                flex: "1 1 240px",
                maxWidth: "420px",
                padding: "0.45rem 0.7rem",
                fontFamily: "var(--font-mono)",
                fontSize: "0.8rem",
                border: "1px solid var(--line)",
                background: "transparent",
                color: "inherit",
              }}
            />
            {years.length > 0 ? (
              <select
                value={yearFilter}
                onChange={(event) => {
                  setYearFilter(event.target.value);
                  if (event.target.value !== "all") setDecadeFilter("all");
                }}
                aria-label="Filter by release year"
                style={{
                  padding: "0.45rem 0.65rem",
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.72rem",
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  border: "1px solid var(--line)",
                  background: yearFilter !== "all" ? "var(--moss-deep, #0f5b3f)" : "transparent",
                  color: yearFilter !== "all" ? "#f7f4ee" : "inherit",
                  cursor: "pointer",
                }}
              >
                <option value="all" style={{ color: "#111", background: "#fff" }}>
                  All years
                </option>
                {years.map((year) => (
                  <option key={year} value={year} style={{ color: "#111", background: "#fff" }}>
                    {year}
                  </option>
                ))}
              </select>
            ) : null}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
            <button
              type="button"
              onClick={pickRandomSong}
              disabled={filtered.length === 0}
              title="Explore a randomly selected Song of the Day"
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.72rem",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                padding: "0.45rem 0.85rem",
                border: "1px solid var(--moss-deep, #0f5b3f)",
                background: "var(--moss-deep, #0f5b3f)",
                color: "#f7f4ee",
                cursor: filtered.length === 0 ? "default" : "pointer",
                opacity: filtered.length === 0 ? 0.5 : 1,
              }}
            >
              Surprise Me ↻
            </button>
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.72rem",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                opacity: 0.75,
              }}
            >
              {visible.length === filtered.length
                ? `${filtered.length} ${filtered.length === 1 ? "pick" : "picks"}`
                : `Showing ${visible.length} of ${filtered.length}`}
            </span>
          </div>
        </div>
        <div
          role="group"
          aria-label="Filter Song of the Day archive by category and decade"
          style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", alignItems: "center" }}
        >
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.68rem",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              opacity: 0.65,
              marginRight: "0.2rem",
            }}
          >
            Filter:
          </span>
          <button
            type="button"
            className={`filter-pill${listFilter === "all" && decadeFilter === "all" ? " is-on" : ""}`}
            aria-pressed={listFilter === "all" && decadeFilter === "all"}
            onClick={() => {
              setListFilter("all");
              setDecadeFilter("all");
            }}
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.72rem",
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              padding: "0.3rem 0.65rem",
              border: "1px solid var(--line)",
              background: listFilter === "all" && decadeFilter === "all" ? "var(--moss-deep, #0f5b3f)" : "transparent",
              color: listFilter === "all" && decadeFilter === "all" ? "#f7f4ee" : "inherit",
              cursor: "pointer",
            }}
          >
            All
          </button>
          {lists.map((list) => {
            const active = listFilter === list;
            return (
              <button
                key={list}
                type="button"
                aria-pressed={active}
                onClick={() => setListFilter(active ? "all" : list)}
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.72rem",
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  padding: "0.3rem 0.65rem",
                  border: "1px solid var(--line)",
                  background: active ? "var(--moss-deep, #0f5b3f)" : "transparent",
                  color: active ? "#f7f4ee" : "inherit",
                  cursor: "pointer",
                }}
              >
                {list}
              </button>
            );
          })}
          {decades.length > 0 ? (
            <>
              <span
                aria-hidden="true"
                style={{
                  width: "1px",
                  height: "16px",
                  background: "var(--line)",
                  margin: "0 0.25rem",
                  opacity: 0.7,
                }}
              />
              {decades.map((decade) => {
                const active = decadeFilter === decade;
                return (
                  <button
                    key={decade}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setDecadeFilter(active ? "all" : decade);
                      if (!active) setYearFilter("all");
                    }}
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.72rem",
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                      padding: "0.3rem 0.65rem",
                      border: "1px solid var(--line)",
                      background: active ? "var(--moss-deep, #0f5b3f)" : "transparent",
                      color: active ? "#f7f4ee" : "inherit",
                      cursor: "pointer",
                    }}
                  >
                    {decade}
                  </button>
                );
              })}
            </>
          ) : null}
          {isFiltering ? (
            <button
              type="button"
              onClick={clearFilters}
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.68rem",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                padding: "0.3rem 0.5rem",
                background: "none",
                border: 0,
                color: "var(--moss-deep, #0f5b3f)",
                textDecoration: "underline",
                cursor: "pointer",
              }}
            >
              Clear filters
            </button>
          ) : null}
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="hint" style={{ padding: "1.5rem 0" }}>
          No songs matched that filter.{" "}
          <button
            type="button"
            onClick={clearFilters}
            style={{
              background: "none",
              border: 0,
              padding: 0,
              color: "var(--moss-deep, #0f5b3f)",
              textDecoration: "underline",
              cursor: "pointer",
              font: "inherit",
            }}
          >
            Clear filters
          </button>
        </p>
      ) : (
        <ol className="archive">
          {visible.map((song, index) => {
            const expanded = open === song.iso;
            const links = appearances[song.spotifyId] ?? [];
            const isToday = song.iso === todayIso;
            const labels = splitListLabels(song.list);
            const metaLine = [...labels, song.year].filter(Boolean).join(" · ");
            const isSurprisePick = surpriseNote?.iso === song.iso;
            return (
              <li key={song.iso} id={song.iso} className={expanded ? "archive-item is-open" : "archive-item"}>
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => {
                    if (expanded) {
                      setOpen("");
                      setSurpriseNote(null);
                    } else {
                      setOpen(song.iso);
                      setSurpriseNote(null);
                    }
                  }}
                >
                  <Sleeve kind="row" src={song.cover} alt="" />
                  <span className="archive-date">{formatStamp(song.iso)}</span>
                  <span>
                    <strong>
                      {isToday ? "Today · " : ""}
                      “{song.title}”{" "}
                      <span style={{ fontWeight: 400, opacity: 0.78 }}>{song.artist}</span>
                    </strong>
                    <em>{metaLine}</em>
                  </span>
                  <span className="archive-action">{expanded ? "Close" : "Play"}</span>
                </button>
                {expanded ? (
                  <div className="archive-body" style={{ paddingTop: "0.75rem" }}>
                    {isSurprisePick && surpriseNote ? (
                      <p
                        style={{
                          margin: "0 0 0.85rem",
                          padding: "0.45rem 0.75rem",
                          borderLeft: "3px solid var(--moss-deep, #0f5b3f)",
                          background: "rgba(15, 91, 63, 0.06)",
                          fontFamily: "var(--font-mono)",
                          fontSize: "0.74rem",
                          letterSpacing: "0.04em",
                          color: "var(--moss-deep, #0f5b3f)",
                        }}
                      >
                        <strong>Random spin:</strong> {surpriseNote.text}
                      </p>
                    ) : null}
                    {song.youtubeId ? (
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                          gap: "1.25rem",
                          alignItems: "stretch",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "space-between",
                            gap: "0.75rem",
                            minWidth: 0,
                          }}
                        >
                          <div>
                            {song.commentary.map((paragraph, pIndex) => (
                              <p
                                key={`${pIndex}-${paragraph.slice(0, 24)}`}
                                style={{ marginTop: pIndex === 0 ? "0.25rem" : undefined }}
                              >
                                <RichText text={paragraph} />
                              </p>
                            ))}
                            <TagList tags={song.tags} />
                          </div>
                          <Player
                            title={song.title}
                            kind={song.kind ?? "track"}
                            spotify={song.spotify}
                            apple={song.apple}
                            bandcamp={song.bandcamp}
                            eager={index === 0}
                          />
                        </div>
                        <div
                          style={{
                            position: "relative",
                            width: "100%",
                            height: "100%",
                            minHeight: "220px",
                            aspectRatio: "16 / 9",
                            border: "1px solid var(--line)",
                            background: "#000",
                            overflow: "hidden",
                          }}
                        >
                          <iframe
                            src={`https://www.youtube-nocookie.com/embed/${song.youtubeId}`}
                            title={`${song.title} video`}
                            loading="lazy"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            style={{
                              position: "absolute",
                              inset: 0,
                              width: "100%",
                              height: "100%",
                              border: 0,
                            }}
                          />
                        </div>
                      </div>
                    ) : (
                      <>
                        {song.commentary.map((paragraph, pIndex) => (
                          <p
                            key={`${pIndex}-${paragraph.slice(0, 24)}`}
                            style={{ marginTop: pIndex === 0 ? "0.25rem" : undefined }}
                          >
                            <RichText text={paragraph} />
                          </p>
                        ))}
                        <TagList tags={song.tags} />
                        <Player
                          title={song.title}
                          kind={song.kind ?? "track"}
                          spotify={song.spotify}
                          apple={song.apple}
                          bandcamp={song.bandcamp}
                          eager={index === 0}
                        />
                      </>
                    )}
                    {links.length > 0 ? (
                      <div
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          alignItems: "center",
                          gap: "0.35rem 0.75rem",
                          marginTop: "0.85rem",
                          paddingTop: "0.65rem",
                          borderTop: "1px solid var(--line)",
                          fontSize: "0.88rem",
                        }}
                      >
                        <span
                          style={{
                            fontFamily: "var(--mono)",
                            fontSize: "0.7rem",
                            letterSpacing: "0.08em",
                            textTransform: "uppercase",
                            color: "var(--moss-deep)",
                            fontWeight: 600,
                          }}
                        >
                          Also on No Shuffle
                        </span>
                        {links.map((link, linkIndex) => (
                          <span key={`${link.kind}:${link.href}:${link.title}`}>
                            {linkIndex > 0 ? (
                              <span style={{ opacity: 0.45, marginRight: "0.75rem" }}>·</span>
                            ) : null}
                            <Link
                              href={link.href}
                              style={{ color: "var(--moss-deep)", textDecoration: "none", fontWeight: 600 }}
                            >
                              {formatLinkLabel(link)}
                            </Link>
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
      )}

      {hasMore ? (
        <div style={{ marginTop: "1.25rem", textAlign: "center" }}>
          <button
            type="button"
            onClick={() => setLimit((prev) => prev + 25)}
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.76rem",
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              padding: "0.55rem 1.25rem",
              border: "1px solid var(--line)",
              background: "transparent",
              color: "inherit",
              cursor: "pointer",
            }}
          >
            Show more ({filtered.length - limit} remaining)
          </button>
        </div>
      ) : null}
    </div>
  );
}
