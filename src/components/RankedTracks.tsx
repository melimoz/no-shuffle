"use client";

import { useId, useMemo, useState } from "react";
import { coverFromUri } from "@/lib/artwork";
import type { CatalogTrack } from "@/lib/tracks";
import { Sleeve } from "./Sleeve";

function matches(track: CatalogTrack, query: string) {
  if (!query) return true;
  if (/^\d+$/.test(query) && String(track.rank) === String(Number(query))) return true;
  const haystack = `${track.title} ${track.artist}`.toLowerCase();
  return haystack.includes(query.toLowerCase());
}

function Row({ track }: { track: CatalogTrack }) {
  const cover = coverFromUri(track.uri);
  return (
    <li>
      <a
        className={cover ? "has-cover" : undefined}
        href={track.href}
        data-uri={track.uri}
        data-rank={track.rank}
        target="_blank"
        rel="noopener noreferrer"
      >
        <span>{String(track.rank).padStart(2, "0")}</span>
        {cover ? <Sleeve kind="row" src={cover} alt="" /> : null}
        <span>
          <strong>{track.title}</strong>
          <em>{track.artist}</em>
        </span>
      </a>
    </li>
  );
}

export function RankedTracks({
  tracks,
  name,
  heading,
  level = 2,
}: {
  tracks: CatalogTrack[];
  name: string;
  heading: string;
  level?: 2 | 3;
}) {
  const inputId = useId();
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<"all" | "top">("all");
  const needle = query.trim();
  const visible = useMemo(
    () => tracks.filter((track) => (scope === "top" ? track.rank <= 10 : true) && matches(track, needle)),
    [tracks, scope, needle],
  );
  const hero = visible.filter((track) => track.rank === 1);
  const top = visible.filter((track) => track.rank > 1 && track.rank <= 10);
  const rest = visible.filter((track) => track.rank > 10);
  const Heading = level === 2 ? "h2" : "h3";
  const restLabel =
    rest.length > 0 && rest[0].rank === 11 && rest[rest.length - 1].rank === tracks.length && rest.length === tracks.length - 10
      ? `${rest[0].rank}–${rest[rest.length - 1].rank}`
      : "Matches";

  return (
    <div className="rank-block">
      <div className="section-head rank-head">
        <Heading className="rank-heading">{heading}</Heading>
      </div>
      <div className="browse-bar">
        <label htmlFor={inputId}>Search {name}</label>
        <input
          id={inputId}
          value={query}
          maxLength={80}
          autoComplete="off"
          placeholder="Artist or song"
          onChange={(event) => setQuery(event.target.value)}
        />
        <div className="service-toggle" role="group" aria-label={`Browse ${name}`}>
          <button type="button" aria-pressed={scope === "top"} onClick={() => setScope("top")}>
            Top 10
          </button>
          <button type="button" aria-pressed={scope === "all"} onClick={() => setScope("all")}>
            All {tracks.length}
          </button>
        </div>
        <p className="hint" aria-live="polite">
          Showing {visible.length} of {tracks.length}
        </p>
      </div>
      {visible.length === 0 ? (
        <p className="empty">Nobody in this stack matches. Clear the search and the ranking comes back.</p>
      ) : (
        <div className="rank-groups">
          {hero.length > 0 ? (
            <div>
              <p className="kicker">Number one</p>
              <ol className="rank-hero">{hero.map((track) => <Row key={track.uri} track={track} />)}</ol>
            </div>
          ) : null}
          {top.length > 0 ? (
            <div>
              <p className="kicker">Top 10</p>
              <ol className="rank-ten">{top.map((track) => <Row key={track.uri} track={track} />)}</ol>
            </div>
          ) : null}
          {rest.length > 0 ? (
            <div>
              <p className="kicker">{restLabel}</p>
              <ol className="rank-rest">{rest.map((track) => <Row key={track.uri} track={track} />)}</ol>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
