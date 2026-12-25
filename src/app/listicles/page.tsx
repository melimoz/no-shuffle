import type { Metadata } from "next";
import Link from "next/link";
import { publishedListicles, publishedSiteSettings } from "@/lib/published";
import { coverFromUri } from "@/lib/artwork";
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
      <header
        style={{
          margin: "0 0 1.35rem",
          padding: "0.9rem 1.15rem",
          background: "#061a12",
          color: "#f6f4ef",
          border: "2px solid #009963",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1rem",
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "0.5rem",
              marginBottom: "0.35rem",
              fontFamily: "var(--font-mono)",
              fontSize: "0.66rem",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            <span
              style={{
                background: "#009963",
                color: "#061a12",
                fontWeight: 800,
                padding: "0.12rem 0.45rem",
              }}
            >
              {settings.listiclesKicker || "Ranked, On Purpose"}
            </span>
            <span style={{ opacity: 0.78 }}>By Melissa Shain</span>
            <span style={{ opacity: 0.45 }}>·</span>
            <span style={{ color: "#009963", fontWeight: 700 }}>
              {listicles.length} {listicles.length === 1 ? "List" : "Lists"}
            </span>
          </div>

          <h1
            style={{
              margin: 0,
              fontSize: "clamp(1.7rem, 4.5vw, 2.35rem)",
              fontWeight: 900,
              lineHeight: 0.95,
              letterSpacing: "-0.03em",
              textTransform: "uppercase",
            }}
          >
            <span>BEST </span>
            <span style={{ color: "#009963" }}>OF</span>
          </h1>

          <p
            style={{
              margin: "0.35rem 0 0",
              fontFamily: "var(--font-mono)",
              fontSize: "0.72rem",
              lineHeight: 1.35,
              color: "rgba(246, 244, 239, 0.84)",
            }}
          >
            {settings.listiclesIntro}
          </p>
        </div>

        {/* Crisp mini podium mark */}
        <div
          aria-hidden="true"
          style={{
            flexShrink: 0,
            display: "grid",
            gridTemplateColumns: "repeat(3, 14px)",
            gap: "4px",
            padding: "7px",
            background: "#f6f4ef",
            border: "2px solid #009963",
            alignItems: "end",
            height: "52px",
          }}
        >
          <span style={{ display: "block", height: "22px", background: "#061a12" }} />
          <span style={{ display: "block", height: "34px", background: "#009963" }} />
          <span style={{ display: "block", height: "14px", background: "#061a12" }} />
        </div>
      </header>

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
