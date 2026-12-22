"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Player } from "./Player";
import { RichText } from "./RichText";
import { Sleeve } from "./Sleeve";
import { TagList } from "./TagList";
import { formatStamp } from "@/lib/format";
import type { PresentedSong } from "@/lib/content";
import type { ContentLink } from "@/lib/published";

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

  useEffect(() => {
    const iso = window.location.hash.replace(/^#/, "");
    if (iso && songs.some((song) => song.iso === iso)) setOpen(iso);
  }, [songs]);

  return (
    <ol className="archive">
      {songs.map((song, index) => {
        const expanded = open === song.iso;
        const links = appearances[song.spotifyId] ?? [];
        return (
          <li key={song.iso} className={expanded ? "archive-item is-open" : "archive-item"}>
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setOpen(expanded ? "" : song.iso)}
            >
              <Sleeve kind="row" src={song.cover} alt="" />
              <span className="archive-date">{formatStamp(song.iso)}</span>
              <span>
                <strong>
                  {index === 0 ? "Today · " : ""}
                  “{song.title}”{" "}
                  <span style={{ fontWeight: 400, opacity: 0.78 }}>{song.artist}</span>
                </strong>
                <em>{song.list}</em>
              </span>
              <span className="archive-action">{expanded ? "Close" : "Play"}</span>
            </button>
            {expanded ? (
              <div className="archive-body">
                {song.commentary.map((paragraph, pIndex) => (
                  <p key={`${pIndex}-${paragraph.slice(0, 24)}`}>
                    <RichText text={paragraph} />
                  </p>
                ))}
                <TagList tags={song.tags} />
                {song.youtubeId ? (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                      gap: "1rem",
                      alignItems: "start",
                      marginTop: "0.75rem",
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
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
                  <Player
                    title={song.title}
                    kind={song.kind ?? "track"}
                    spotify={song.spotify}
                    apple={song.apple}
                    bandcamp={song.bandcamp}
                    eager={index === 0}
                  />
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
  );
}
