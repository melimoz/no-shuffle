"use client";

import { useState } from "react";
import { mediaLinks } from "@/lib/embeds";
import type { Playlist } from "@/lib/content";
import { frameHeight } from "./Player";

export function PlaylistStack({ playlists }: { playlists: Playlist[] }) {
  return (
    <div className="playlist-list">
      {playlists.map((playlist, index) => (
        <PlaylistCard key={playlist.id} playlist={playlist} eager={index === 0} />
      ))}
    </div>
  );
}

function PlaylistCard({ playlist, eager = false }: { playlist: Playlist; eager?: boolean }) {
  const [service, setService] = useState<"spotify" | "apple">("spotify");
  const side = service === "spotify" ? playlist.spotify : playlist.apple;
  if (!side.media) return null;
  const links = mediaLinks(side.media);
  const active = service === "spotify" ? links.spotify : links.apple;

  return (
    <article className="playlist-card">
      <div className="playlist-copy">
        <p className="kicker">{playlist.kicker}</p>
        <h2>{playlist.title}</h2>
        <p>{playlist.dek}</p>
        <div className="service-toggle" role="group" aria-label={`Player for ${playlist.title}`}>
          <button type="button" aria-pressed={service === "spotify"} onClick={() => setService("spotify")}>
            Spotify
          </button>
          <button type="button" aria-pressed={service === "apple"} onClick={() => setService("apple")}>
            Apple Music
          </button>
          <a href={active.open} target="_blank" rel="noopener noreferrer">
            Open
          </a>
        </div>
        <p className="credit">{side.credit}</p>
        <ol className="tracks">
          {side.tracks.map((track, index) => (
            <li key={`${track.artist}-${track.title}`}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <div>
                <strong>{track.title}</strong>
                <em>{track.artist}</em>
                <p>{track.note}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="footnote">{side.footnote}</p>
      </div>
      <div className="bezel">
        <iframe
          key={active.embed}
          src={active.embed}
          title={`${playlist.title} on ${active.credit}`}
          height={frameHeight(side.kind, service)}
          loading={eager ? "eager" : "lazy"}
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    </article>
  );
}
