import type { Metadata } from "next";
import Link from "next/link";
import { publishedListicles, publishedSiteSettings } from "@/lib/published";
import { coverFromUri } from "@/lib/artwork";
import { Player } from "@/components/Player";
import { Sleeve } from "@/components/Sleeve";
import { SpotifyEmbed } from "@/components/SpotifyEmbed";

export const metadata: Metadata = {
  title: "Best Of (2009–2026) · Annual Song Lists & Rankings",
  description: "Browse No Shuffle's best-of song lists from 2009 to 2026. Nearly two decades of annual rankings, notes, and streaming playlists.",
  alternates: { canonical: "/listicles" },
};

export const dynamic = "force-dynamic";

function extractYear(value: string | undefined | null): number | null {
  if (!value) return null;
  const match = String(value).match(/\b(19|20)\d{2}\b/);
  return match ? Number(match[0]) : null;
}

export default async function ListiclesPage() {
  const [settings, listicles] = await Promise.all([publishedSiteSettings(), publishedListicles()]);
  const [lead, ...rest] = listicles;
  const first = lead.tracks[0];
  const leadCover = lead.cover ?? coverFromUri(first?.uri);

  const numericYears = listicles
    .map((item) => extractYear(item.stamp) ?? extractYear(item.title))
    .filter((y): y is number => y !== null)
    .sort((a, b) => a - b);

  const minYear = numericYears[0];
  const maxYear = numericYears[numericYears.length - 1];
  const yearRange =
    minYear && maxYear && minYear !== maxYear
      ? `${minYear}–${maxYear}`
      : minYear
        ? String(minYear)
        : "";

  const originPiece = rest.find(
    (piece) => (extractYear(piece.stamp) ?? extractYear(piece.title)) === 2009,
  );
  const modernRest = rest.filter((piece) => {
    const y = extractYear(piece.stamp) ?? extractYear(piece.title);
    return y !== 2009 && (y === null || y > 2009);
  });
  const preBlogRest = rest.filter((piece) => {
    const y = extractYear(piece.stamp) ?? extractYear(piece.title);
    return y !== null && y < 2009;
  });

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
              {yearRange ? ` · ${yearRange}` : ""}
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

      <article className="card lead listicle-lead" id={`year-${extractYear(lead.stamp) ?? extractYear(lead.title) ?? lead.slug}`}>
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

      {rest.length > 0 ? (
        <nav
          aria-label="Jump to year list"
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: "0.35rem",
            margin: "1.25rem 0 0",
            padding: "0.65rem 0.85rem",
            border: "1px solid var(--line)",
            background: "rgba(6, 26, 18, 0.03)",
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.66rem",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              opacity: 0.7,
              marginRight: "0.25rem",
            }}
          >
            Jump to year:
          </span>
          {rest.map((piece) => {
            const year = extractYear(piece.stamp) ?? extractYear(piece.title);
            const anchorId = `year-${year ?? piece.slug}`;
            const label = year ? String(year) : piece.stamp || piece.title;
            const isOrigin = year === 2009;
            return (
              <a
                key={piece.slug}
                href={`#${anchorId}`}
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.7rem",
                  letterSpacing: "0.05em",
                  textDecoration: "none",
                  padding: "0.22rem 0.5rem",
                  border: isOrigin ? "1px solid #009963" : "1px solid var(--line)",
                  color: isOrigin ? "var(--moss-deep, #0f5b3f)" : "inherit",
                  fontWeight: isOrigin ? 700 : 500,
                }}
              >
                {label}
              </a>
            );
          })}
        </nav>
      ) : null}

      <div className="card-grid gap-top">
        {modernRest.map((piece) => {
          const track = piece.tracks[0];
          const cover = piece.cover ?? coverFromUri(track?.uri);
          const year = extractYear(piece.stamp) ?? extractYear(piece.title);
          return (
            <article key={piece.slug} id={`year-${year ?? piece.slug}`} className="card">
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

        {originPiece ? (
          <article
            key={originPiece.slug}
            id="year-2009"
            className="card"
            style={{
              gridColumn: "1 / -1",
              border: "2px solid var(--moss-deep, #0f5b3f)",
              background: "rgba(6, 26, 18, 0.03)",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: "1.25rem",
              alignItems: "center",
            }}
          >
            <Sleeve
              src={originPiece.cover ?? coverFromUri(originPiece.tracks[0]?.uri)}
              alt={
                originPiece.tracks[0]
                  ? `${originPiece.tracks[0].artist} - ${originPiece.tracks[0].title}`
                  : originPiece.title
              }
            />
            <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem", minWidth: 0 }}>
              <p
                style={{
                  margin: 0,
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.68rem",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "var(--moss-deep, #0f5b3f)",
                  fontWeight: 700,
                }}
              >
                Est. 2009 · Where it started
              </p>
              <p className="kicker" style={{ margin: 0 }}>
                {originPiece.trackCount > 0 ? `${originPiece.trackCount} tracks` : "Archive year list"}
                {originPiece.tracks[0] ? ` · No. 1 ${originPiece.tracks[0].artist}` : ""}
              </p>
              <h2 style={{ margin: 0 }}>
                <Link href={originPiece.path}>{originPiece.title}</Link>
              </h2>
              {originPiece.tracks[0] ? (
                <p className="byline" style={{ margin: 0 }}>
                  {originPiece.tracks[0].artist} - {originPiece.tracks[0].title}
                </p>
              ) : null}
              <p style={{ margin: "0.15rem 0 0" }}>{originPiece.dek}</p>
              <div className="card-foot" style={{ marginTop: "0.5rem" }}>
                <p className="year-mark">{originPiece.stamp}</p>
                <Link className="text-link" href={originPiece.path}>
                  The full ranking
                </Link>
              </div>
            </div>
          </article>
        ) : null}
      </div>

      {preBlogRest.length > 0 ? (
        <section style={{ marginTop: "2rem" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              marginBottom: "1rem",
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.68rem",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "var(--moss-deep, #0f5b3f)",
                fontWeight: 700,
                whiteSpace: "nowrap",
              }}
            >
              Retrospective · Pre-Blog Years
            </span>
            <span style={{ flex: 1, height: "1px", background: "var(--line)" }} />
          </div>
          <div className="card-grid">
            {preBlogRest.map((piece) => {
              const track = piece.tracks[0];
              const cover = piece.cover ?? coverFromUri(track?.uri);
              const year = extractYear(piece.stamp) ?? extractYear(piece.title);
              return (
                <article key={piece.slug} id={`year-${year ?? piece.slug}`} className="card">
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
        </section>
      ) : null}
    </div>
  );
}
