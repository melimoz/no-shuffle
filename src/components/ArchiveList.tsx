"use client";

import { useEffect, useState } from "react";
import { Player } from "./Player";
import { RichText } from "./RichText";
import { Sleeve } from "./Sleeve";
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
                  {song.title}
                </strong>
                <em>
                  {song.artist} · {song.list}
                </em>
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
                {song.youtubeId ? (
                  <p>
                    <a href={`https://www.youtube.com/watch?v=${song.youtubeId}`} target="_blank" rel="noopener noreferrer">
                      Watch the video
                    </a>
                  </p>
                ) : null}
                <ul className="tags">
                  {song.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
                <Player title={song.title} kind={song.kind ?? "track"} spotify={song.spotify} apple={song.apple} bandcamp={song.bandcamp} eager={index === 0} />
              </div>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
