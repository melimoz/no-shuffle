import type { Metadata } from "next";
import Link from "next/link";
import { EmbedLab } from "@/components/EmbedLab";
import { GuestMixes } from "@/components/GuestMixes";
import { PageIntro } from "@/components/PageIntro";
import { Player } from "@/components/Player";
import { RankedTracks } from "@/components/RankedTracks";
import { SpotifyEmbed } from "@/components/SpotifyEmbed";
import { publishedPlaylists, publishedSiteSettings } from "@/lib/published";
import { listMixes } from "@/lib/submissions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Playlists",
  description: "Indie Remix, Turn Up, and Vintage BIRP. Melissa Shain’s Spotify playlists, plus guest mixes she has posted.",
  alternates: { canonical: "/playlists" },
};

export default async function PlaylistsPage() {
  const [settings, playlists, guestMixes] = await Promise.all([
    publishedSiteSettings(),
    publishedPlaylists(),
    listMixes(false),
  ]);
  return (
    <div className="page">
      <PageIntro kicker={settings.playlistsKicker} title={settings.playlistsTitle} lede={settings.playlistsIntro} />
      <div className="jump-row">
        {playlists.map((piece) => (
          <a key={piece.slug} href={`#${piece.slug}`}>
            {piece.title}
          </a>
        ))}
      </div>
      {playlists.map((piece, index) => (
        <article key={piece.slug} id={piece.slug} className="feature-block" data-playlist-id={piece.id}>
          <div className="playlist-card">
            <div className="playlist-copy">
              <p className="kicker">
                Melissa Shain’s playlist{piece.trackCount > 0 ? ` · ${piece.trackCount} tracks` : ""}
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
                {piece.apple ? (
                  <>
                    {" · "}
                    <a href={piece.apple.open} target="_blank" rel="noopener noreferrer">
                      Open in Apple Music
                    </a>
                  </>
                ) : null}
              </p>
            </div>
            {piece.apple ? (
              <Player
                title={piece.title}
                kind="playlist"
                spotify={{ embed: piece.embedUrl, open: piece.url, credit: "Spotify" }}
                apple={piece.apple}
                height={420}
                eager={index === 0}
              />
            ) : (
              <SpotifyEmbed title={`${piece.title} on Spotify`} src={piece.embedUrl} eager={index === 0} height={420} />
            )}
          </div>
          {piece.tracks.length > 0 ? (
            <RankedTracks tracks={piece.tracks} name={piece.title} heading="The tracklist" level={3} mode="playlist" />
          ) : null}
        </article>
      ))}
      <GuestMixes mixes={guestMixes} heading={settings.guestMixesHeading} invite={settings.guestMixesInvite} />
      <div className="section-head">
        <h2>{settings.playlistsLinkHeading}</h2>
      </div>
      <EmbedLab kicker={settings.playlistsPasteKicker} heading={settings.playlistsPasteHeading} copy={settings.playlistsPasteCopy} />
    </div>
  );
}
