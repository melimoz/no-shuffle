"use client";

import { useId, useMemo, useState } from "react";
import { coverFromUri } from "@/lib/artwork";
import type { CatalogTrack } from "@/lib/tracks";
import { Sleeve } from "./Sleeve";

type TrackWithCover = CatalogTrack & { cover?: string | null };

function matches(track: TrackWithCover, query: string) {
  if (!query) return true;
  if (/^\d+$/.test(query) && String(track.rank) === String(Number(query))) return true;
  const titleAndArtist = `${track.title} ${track.artist}`.toLowerCase();
  return titleAndArtist.includes(query.toLowerCase());
}

function Pick({ track }: { track: TrackWithCover }) {
  const cover = track.cover ?? coverFromUri(track.uri);
  return (
    <li>
      <a
        href={track.href}
        title={`${track.title} - ${track.artist}`}
        data-uri={track.uri}
        data-rank={track.rank}
        target="_blank"
        rel="noopener noreferrer"
      >
        {cover ? <Sleeve kind="row" src={cover} alt="" /> : <span className="pick-gap" aria-hidden="true" />}
        <span className="pick-no">{String(track.rank).padStart(2, "0")}</span>
        <span className="pick-name">
          <strong>{track.title}</strong>
          <em> - {track.artist}</em>
        </span>
      </a>
    </li>
  );
}

function Liner({ track }: { track: TrackWithCover }) {
  return (
    <li>
      <a
        href={track.href}
        title={`${track.title} - ${track.artist}`}
        data-uri={track.uri}
        data-rank={track.rank}
        target="_blank"
        rel="noopener noreferrer"
      >
        <span>{track.rank}</span>
        <span>
          {track.title}
          <em> - {track.artist}</em>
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
  mode = "listicle",
  limit,
}: {
  tracks: TrackWithCover[];
  name: string;
  heading: string;
  level?: 2 | 3;
  mode?: "listicle" | "playlist";
  limit?: number;
}) {
  const inputId = useId();
  const preview = limit ?? (mode === "playlist" ? 20 : 10);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const needle = query.trim();
  const searching = needle.length > 0;
  const matched = useMemo(() => tracks.filter((track) => matches(track, needle)), [tracks, needle]);
  const shown = searching || open ? matched : matched.filter((track) => track.rank <= preview);
  const picks = mode === "listicle" ? shown.filter((track) => track.rank <= 10) : [];
  const liner = mode === "listicle" ? shown.filter((track) => track.rank > 10) : shown;
  const Heading = level === 2 ? "h2" : "h3";
  const moreLabel =
    mode === "playlist" ? `Show full ${tracks.length}-song tracklist` : `Show all ${tracks.length} tracks`;

  return (
    <div className="rank-block">
      <style>{`
        .rank-block .rank-picks,
        .rank-block .liner-notes {
          display: block;
          column-count: 2;
          column-gap: 2rem;
        }
        .rank-block .rank-picks > li,
        .rank-block .liner-notes > li {
          break-inside: avoid;
        }
        .rank-block .pick-name,
        .rank-block .liner-notes a > span:last-child {
          white-space: normal;
          overflow: visible;
          text-overflow: clip;
        }
        @media (max-width: 640px) {
          .rank-block .rank-picks,
          .rank-block .liner-notes {
            column-count: 1;
          }
        }
      `}</style>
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
        <p className="hint" aria-live="polite">
          {searching
            ? `${matched.length} of ${tracks.length}`
            : open
              ? `All ${tracks.length}`
              : `${mode === "playlist" ? "First" : "Top"} ${Math.min(preview, tracks.length)}`}
        </p>
      </div>
      {shown.length === 0 ? (
        <p className="empty">
          Nothing matches.{" "}
          <button type="button" className="empty-clear" onClick={() => setQuery("")}>
            Clear the search
          </button>
        </p>
      ) : (
        <div className="rank-groups">
          {picks.length > 0 ? (
            <ol className="rank-picks">
              {picks.map((track) => (
                <Pick key={`${track.rank}-${track.uri}`} track={track} />
              ))}
            </ol>
          ) : null}
          {liner.length > 0 ? (
            <ol className="liner-notes">
              {liner.map((track) => (
                <Liner key={`${track.rank}-${track.uri}`} track={track} />
              ))}
            </ol>
          ) : null}
        </div>
      )}
      {!searching && tracks.length > preview ? (
        <button type="button" className="liner-toggle" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
          {open ? "Show less" : moreLabel}
        </button>
      ) : null}
    </div>
  );
}
