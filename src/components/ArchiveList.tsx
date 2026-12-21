"use client";

import { useEffect, useState } from "react";
import { Player } from "./Player";
import { RichText } from "./RichText";
import { Sleeve } from "./Sleeve";
import { TagList } from "./TagList";
import { formatStamp } from "@/lib/format";
import type { PresentedSong } from "@/lib/content";

export function ArchiveList({ songs }: { songs: PresentedSong[] }) {
  const [open, setOpen] = useState(songs[0]?.iso ?? "");

  useEffect(() => {
    const iso = window.location.hash.replace(/^#/, "");
    if (iso && songs.some((song) => song.iso === iso)) setOpen(iso);
  }, [songs]);

  return (
    <ol className="archive">
      {songs.map((song, index) => {
        const expanded = open === song.iso;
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
                {song.commentary.map((paragraph, index) => (
                  <p key={`${index}-${paragraph.slice(0, 24)}`}>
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
              </div>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
