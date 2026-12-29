import Link from "next/link";
import { coverFromUri } from "@/lib/artwork";
import { LISTICLES, type CatalogPiece } from "@/lib/catalog";
import { Player } from "./Player";
import { Sleeve } from "./Sleeve";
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
  const first = piece.tracks[0];

  return (
    <section className="feature-year" data-playlist-id={piece.id} aria-labelledby="homepage-lead-title">
      <div className="centerpiece">
        <div className="centerpiece-grid">
          <div className="centerpiece-copy">
            <div className="centerpiece-head">
              <Link href={piece.path} aria-label={`Read ${piece.title}`} style={{ display: "block", flexShrink: 0 }}>
                <Sleeve src={coverFromUri(first.uri)} alt={`${first.artist} - ${first.title}`} />
              </Link>
              <div className="centerpiece-meta">
                <p className="sticker">
                  Best Of · {piece.trackCount} songs{piece.subtitle ? ` · By ${piece.subtitle}` : ""}
                </p>
                <h2 id="homepage-lead-title">
                  <Link href={piece.path} style={{ color: "inherit", textDecoration: "none" }}>
                    {piece.title}
                  </Link>
                </h2>
              </div>
            </div>
            <p className="lede">{piece.dek}</p>
            <div className="centerpiece-foot">
              <Link className="centerpiece-cta" href={piece.path}>
                Read the Best Of
              </Link>
            </div>
            <div className="centerpiece-also">
              <span>Also ranked:</span>
              {others.map((item) => {
                const label = extractYear(item.stamp) ?? extractYear(item.title) ?? item.title;
                return (
                  <Link key={item.slug} href={item.path}>
                    {label}
                  </Link>
                );
              })}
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
      </div>
    </section>
  );
}
