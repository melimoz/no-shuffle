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
  description: "Melissa Shain’s ranked year lists, 2018 through 2026.",
  alternates: { canonical: "/listicles" },
};

export const dynamic = "force-dynamic";

export default async function ListiclesPage() {
  const [settings, listicles] = await Promise.all([publishedSiteSettings(), publishedListicles()]);
  const [lead, ...rest] = listicles;
  const first = lead.tracks[0];

  return (
    <div className="page">
      <PageIntro kicker={settings.listiclesKicker} title={settings.listiclesTitle} lede={settings.listiclesIntro} />
      <article className="card lead listicle-lead">
        <Sleeve src={coverFromUri(first.uri)} alt={`${first.artist} - ${first.title}`} />
        <p className="kicker">
          {lead.trackCount} tracks · No. 1 {first.artist}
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
        {rest.map((piece) => (
          <article key={piece.slug} className="card">
            <Sleeve src={coverFromUri(piece.tracks[0].uri)} alt={`${piece.tracks[0].artist} - ${piece.tracks[0].title}`} />
            <p className="kicker">
              {piece.trackCount} tracks · No. 1 {piece.tracks[0].artist}
            </p>
            <h2>
              <Link href={piece.path}>{piece.title}</Link>
            </h2>
            <p className="byline">
              {piece.tracks[0].artist} - {piece.tracks[0].title}
            </p>
            <p>{piece.dek}</p>
            <div className="card-foot">
              <p className="year-mark">{piece.stamp}</p>
              <Link className="text-link" href={piece.path}>
                The full ranking
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
