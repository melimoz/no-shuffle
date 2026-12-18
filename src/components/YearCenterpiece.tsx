import Link from "next/link";
import { coverFromUri } from "@/lib/artwork";
import { LISTICLES, type CatalogPiece } from "@/lib/catalog";
import { RankedTracks } from "./RankedTracks";
import { Sleeve } from "./Sleeve";
import { SpotifyEmbed } from "./SpotifyEmbed";

export function YearCenterpiece({ piece, heading }: { piece: CatalogPiece; heading: string }) {
  const others = LISTICLES.filter((item) => item.slug !== piece.slug);
  const first = piece.tracks[0];

  return (
    <section className="feature-year" data-playlist-id={piece.id} aria-labelledby="homepage-lead-title">
      <div className="centerpiece">
        <div className="centerpiece-grid">
          <div>
            <p className="sticker">Best Of · {piece.trackCount} songs</p>
            <Sleeve src={coverFromUri(first.uri)} alt={`${first.artist} - ${first.title}`} />
            <h2 id="homepage-lead-title">{piece.title}</h2>
            <p className="lede">{piece.dek}</p>
            <p className="byline">{piece.subtitle}</p>
            <p>
              <Link href={piece.path}>Read the Best Of</Link>
            </p>
            <p className="centerpiece-also">
              Also ranked:{" "}
              {others.map((item, index) => (
                <span key={item.slug}>
                  {index > 0 ? " · " : null}
                  <Link href={item.path}>{item.title}</Link>
                </span>
              ))}
            </p>
          </div>
          <SpotifyEmbed title={`${piece.title} on Spotify`} src={piece.embedUrl} eager height={420} />
        </div>
      </div>
      <div className="rank-sheet">
        <RankedTracks tracks={piece.tracks} name={piece.title} heading={heading} level={3} />
      </div>
    </section>
  );
}
