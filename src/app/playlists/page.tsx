import type { Metadata } from "next";
import Link from "next/link";
import { EmbedLab } from "@/components/EmbedLab";
import { RankedTracks } from "@/components/RankedTracks";
import { SpotifyEmbed } from "@/components/SpotifyEmbed";
import { PLAYLIST_PIECES } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Playlists",
  description: "Indie Remix and Turn Up, Melissa Shain’s Spotify playlists, plus a box to test your own embed link.",
};

export default function PlaylistsPage() {
  return (
    <div className="page">
      <p className="kicker">Her stacks</p>
      <h1 className="page-title">Playlists</h1>
      <p className="lede">
        Two playlists I actually keep open. Indie Remix is for when I want a song I already know, except someone else
        got their hands on it. Turn Up is for when talking should be optional. Your own link still has a box at the bottom.
      </p>
      <div className="jump-row">
        {PLAYLIST_PIECES.map((piece) => (
          <a key={piece.slug} href={`#${piece.slug}`}>
            {piece.title}
          </a>
        ))}
      </div>
      {PLAYLIST_PIECES.map((piece, index) => (
        <article key={piece.slug} id={piece.slug} className="feature-block" data-playlist-id={piece.id}>
          <div className="playlist-card">
            <div className="playlist-copy">
              <p className="kicker">
                Melissa Shain’s playlist · {piece.trackCount} tracks
              </p>
              <h2>
                <Link href={piece.path}>{piece.title}</Link>
              </h2>
              <p>{piece.dek}</p>
              <p className="byline">{piece.subtitle}</p>
              <p>
                <Link className="text-link" href={piece.path}>
                  Read the piece
                </Link>
              </p>
              <p>
                <a href={piece.url} target="_blank" rel="noopener noreferrer">
                  Open in Spotify
                </a>
              </p>
            </div>
            <SpotifyEmbed title={`${piece.title} on Spotify`} src={piece.embedUrl} eager={index === 0} height={420} />
          </div>
          <RankedTracks tracks={piece.tracks} name={piece.title} heading="The track list" level={3} mode="playlist" />
        </article>
      ))}
      <div className="section-head">
        <h2>Your link</h2>
      </div>
      <EmbedLab />
    </div>
  );
}
