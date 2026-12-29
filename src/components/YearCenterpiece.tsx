import Link from "next/link";
import { LISTICLES, type CatalogPiece } from "@/lib/catalog";
import { Player } from "./Player";
import { SpotifyEmbed } from "./SpotifyEmbed";

function extractYear(value: string | undefined | null): string | null {
  if (!value) return null;
  const match = String(value).match(/\b(19|20)\d{2}\b/);
  return match ? match[0] : null;
}

export function YearCenterpiece({
  piece,
  allListicles = LISTICLES,
}: {
  piece: CatalogPiece;
  heading?: string;
  allListicles?: CatalogPiece[];
}) {
  const others = allListicles.filter((item) => item.slug !== piece.slug);
  const totalYears = allListicles.length;

  return (
    <section className="feature-year" data-playlist-id={piece.id} aria-labelledby="homepage-lead-title">
      <div className="centerpiece">
        <div className="centerpiece-grid" style={{ alignItems: "center" }}>
          <div className="centerpiece-copy">
            <div className="centerpiece-meta">
              <p className="sticker">
                Best Of · {piece.trackCount} songs{piece.subtitle ? ` · By ${piece.subtitle}` : ""}
              </p>
              <h2
                id="homepage-lead-title"
                style={{
                  fontSize: "clamp(2.4rem, 5vw, 3.6rem)",
                  lineHeight: 0.95,
                  marginTop: "0.5rem",
                  marginBottom: 0,
                }}
              >
                <Link href={piece.path} style={{ color: "inherit", textDecoration: "none" }}>
                  {piece.title}
                </Link>
              </h2>
            </div>
            <p className="lede" style={{ marginTop: "0.85rem" }}>
              {piece.dek}
            </p>
            <div className="centerpiece-foot" style={{ marginTop: "1rem" }}>
              <Link className="centerpiece-cta" href={piece.path}>
                Read the Best Of
              </Link>
            </div>
          </div>
          {piece.apple ? (
            <Player
              title={piece.title}
              kind="playlist"
              spotify={{ embed: piece.embedUrl, open: piece.url, credit: "Spotify" }}
              apple={piece.apple}
              height={175}
              eager
            />
          ) : (
            <SpotifyEmbed title={`${piece.title} on Spotify`} src={piece.embedUrl} eager height={152} />
          )}
        </div>
        <div
          className="centerpiece-also"
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: "0.4rem",
            marginTop: "1.35rem",
            paddingTop: "0.95rem",
            borderTop: "1px solid rgba(255, 255, 255, 0.16)",
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.68rem",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "#009963",
              marginRight: "0.35rem",
              whiteSpace: "nowrap",
            }}
          >
            {totalYears} Years Archived:
          </span>
          {others.map((item) => {
            const label = extractYear(item.stamp) ?? extractYear(item.title) ?? item.title;
            const isOrigin = label === "2009";
            return (
              <Link
                key={item.slug}
                href={item.path}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  padding: "0.22rem 0.5rem",
                  background: isOrigin ? "rgba(0, 153, 99, 0.22)" : "rgba(255, 255, 255, 0.08)",
                  border: isOrigin ? "1px solid #009963" : "1px solid rgba(255, 255, 255, 0.22)",
                  color: isOrigin ? "#7ee8be" : "#f6f4ef",
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  letterSpacing: "0.04em",
                  textDecoration: "none",
                }}
              >
                {label}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
