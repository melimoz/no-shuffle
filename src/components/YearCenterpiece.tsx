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

  return (
    <section className="feature-year" data-playlist-id={piece.id} aria-labelledby="homepage-lead-title">
      <style>{`
        .centerpiece-year-chip {
          display: inline-flex;
          align-items: center;
          padding: 0.28rem 0.52rem;
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.22);
          color: #f6f4ef;
          font-family: var(--font-mono);
          font-size: 0.76rem;
          font-weight: 700;
          letter-spacing: 0.03em;
          text-decoration: none;
          transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
        }
        .centerpiece-year-chip:hover,
        .centerpiece-year-chip:focus-visible {
          background: rgba(52, 211, 153, 0.18);
          border-color: var(--mint);
          color: var(--mint);
        }
        .centerpiece .service-toggle button {
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.22);
          color: #f6f4ef;
          font-family: var(--font-mono);
          font-size: 0.76rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          padding: 0.4rem 0.85rem;
          min-height: 0;
          transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
        }
        .centerpiece .service-toggle button:hover,
        .centerpiece .service-toggle button:focus-visible {
          background: rgba(52, 211, 153, 0.18);
          border-color: var(--mint);
          color: var(--mint);
        }
        .centerpiece .service-toggle button[aria-pressed="true"],
        .centerpiece .service-toggle button[aria-pressed="true"]:hover {
          background: var(--moss);
          border-color: var(--moss);
          color: #ffffff;
        }
      `}</style>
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
              height={152}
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
            gap: "0.35rem",
            marginTop: "1.1rem",
            paddingTop: "0.85rem",
            borderTop: "1px solid rgba(255, 255, 255, 0.16)",
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.72rem",
              fontWeight: 700,
              letterSpacing: "0.07em",
              textTransform: "uppercase",
              color: "var(--mint)",
              marginRight: "0.3rem",
              whiteSpace: "nowrap",
            }}
          >
            All years:
          </span>
          {others.map((item) => {
            const label = extractYear(item.stamp) ?? extractYear(item.title) ?? item.title;
            return (
              <Link key={item.slug} href={item.path} className="centerpiece-year-chip">
                {label}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
