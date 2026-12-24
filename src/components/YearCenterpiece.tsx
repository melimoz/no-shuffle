import Link from "next/link";
import { coverFromUri } from "@/lib/artwork";
import { LISTICLES, type CatalogPiece } from "@/lib/catalog";
import { Player } from "./Player";
import { RankedTracks } from "./RankedTracks";
import { Sleeve } from "./Sleeve";
import { SpotifyEmbed } from "./SpotifyEmbed";

export function YearCenterpiece({
  piece,
  heading,
  allListicles = LISTICLES,
}: {
  piece: CatalogPiece;
  heading: string;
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
              <Sleeve src={coverFromUri(first.uri)} alt={`${first.artist} - ${first.title}`} />
              <div className="centerpiece-meta">
                <p className="sticker">Best Of · {piece.trackCount} songs</p>
                <h2 id="homepage-lead-title">{piece.title}</h2>
              </div>
            </div>
            <p className="lede">{piece.dek}</p>
            <div className="centerpiece-foot">
              <p className="byline">{piece.subtitle}</p>
              <Link className="centerpiece-cta" href={piece.path}>
                Read the Best Of
              </Link>
            </div>
            <div className="centerpiece-also">
              <span>Also ranked:</span>
              {others.map((item) => (
                <Link key={item.slug} href={item.path}>
                  {item.title}
                </Link>
              ))}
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
      <div className="rank-sheet">
        <RankedTracks tracks={piece.tracks} name={piece.title} heading={heading} level={3} limit={5} />
      </div>
    </section>
  );
}
