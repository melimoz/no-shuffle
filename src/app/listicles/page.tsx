import type { Metadata } from "next";
import Link from "next/link";
import { publishedListicles, publishedSiteSettings } from "@/lib/published";
import { coverFromUri } from "@/lib/artwork";
import { PageIntro } from "@/components/PageIntro";
import { Player } from "@/components/Player";
import { Sleeve } from "@/components/Sleeve";
import { SpotifyEmbed } from "@/components/SpotifyEmbed";

export const metadata: Metadata = {
  title: "Best Of",
  description: "Melissa Shain’s ranked year lists, 2011 through 2026.",
  alternates: { canonical: "/listicles" },
};

export const dynamic = "force-dynamic";

export default async function ListiclesPage() {
  const [settings, listicles] = await Promise.all([publishedSiteSettings(), publishedListicles()]);
  const [lead, ...rest] = listicles;
  const first = lead.tracks[0];
  const leadCover = lead.cover ?? coverFromUri(first?.uri);

  return (
    <div className="page">
      <PageIntro kicker={settings.listiclesKicker} title={settings.listiclesTitle} lede={settings.listiclesIntro} />
      <article className="card lead listicle-lead">
        <Sleeve src={leadCover} alt={first ? `${first.artist} - ${first.title}` : lead.title} />
        <p className="kicker">
          {lead.trackCount > 0 ? `${lead.trackCount} tracks` : "Year list"}
          {first ? ` · No. 1 ${first.artist}` : ""}
        </p>
        <h2>
          <Link href={lead.path}>{lead.title}</Link>
        </h2>
        <p>{lead.dek}</p>
        <p className="byline">{lead.subtitle}</p>
        {lead.apple ? (
          <Player
            title={lead.title}
            kind="playlist"
            spotify={{ embed: lead.embedUrl, open: lead.url, credit: "Spotify" }}
            apple={lead.apple}
            height={380}
            eager
          />
        ) : (
          <SpotifyEmbed title={`${lead.title} on Spotify`} src={lead.embedUrl} eager height={380} />
        )}
        <div className="card-foot">
          <p className="year-mark">{lead.stamp}</p>
          <Link className="text-link" href={lead.path}>
            The full ranking
          </Link>
        </div>
      </article>
      <div className="card-grid gap-top">
        {rest.map((piece) => {
          const track = piece.tracks[0];
          const cover = piece.cover ?? coverFromUri(track?.uri);
          return (
            <article key={piece.slug} className="card">
              <Sleeve src={cover} alt={track ? `${track.artist} - ${track.title}` : piece.title} />
              <p className="kicker">
                {piece.trackCount > 0 ? `${piece.trackCount} tracks` : "Archive year list"}
                {track ? ` · No. 1 ${track.artist}` : ""}
              </p>
              <h2>
                <Link href={piece.path}>{piece.title}</Link>
              </h2>
              {track ? (
                <p className="byline">
                  {track.artist} - {track.title}
                </p>
              ) : null}
              <p>{piece.dek}</p>
              <div className="card-foot">
                <p className="year-mark">{piece.stamp}</p>
                <Link className="text-link" href={piece.path}>
                  The full ranking
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
