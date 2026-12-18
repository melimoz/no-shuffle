import type { Metadata } from "next";
import Link from "next/link";
import { EmbedLab } from "@/components/EmbedLab";
import { PlaylistStack } from "@/components/PlaylistStack";
import { RankedTracks } from "@/components/RankedTracks";
import { SpotifyEmbed } from "@/components/SpotifyEmbed";
import { PLAYLIST_PIECES } from "@/lib/catalog";
import { PLAYLISTS } from "@/lib/content";

export const metadata: Metadata = {
  title: "Playlists",
  description: "Indie Remix and Turn Up, Melissa’s Spotify playlists, plus a box to test your own embed link.",
};

export default function PlaylistsPage() {
  return (
    <div className="page">
      <p className="kicker">Her stacks</p>
      <h1 className="page-title">Playlists</h1>
      <p className="lede">
        Indie Remix and Turn Up are the playlists. Full track lists, her order, live Spotify players. The older
        drawers under them are other records I still want in the room.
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
                Melissa’s playlist · {piece.trackCount} tracks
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
          <RankedTracks tracks={piece.tracks} name={piece.title} heading="The track list" level={3} />
        </article>
      ))}
      <div className="section-head">
        <h2>Also in the drawer</h2>
      </div>
      <p className="lede">
        Dig Me Out, a public indie-sleaze pile, and a guitar bulletin board. Spotify and Apple Music, with notes on
        which player is which.
      </p>
      <PlaylistStack playlists={PLAYLISTS} />
      <div className="section-head">
        <h2>Your link</h2>
      </div>
      <EmbedLab />
    </div>
  );
}
