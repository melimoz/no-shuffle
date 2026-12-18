import Link from "next/link";
import { AuthorByline } from "@/components/AuthorByline";
import { coverFromUri } from "@/lib/artwork";
import type { CatalogPiece } from "@/lib/catalog";
import { formatStamp } from "@/lib/format";
import { CommentThread } from "./CommentThread";
import { Player } from "./Player";
import { RichText } from "./RichText";
import { RankedTracks } from "./RankedTracks";
import { Sleeve } from "./Sleeve";
import { SpotifyEmbed } from "./SpotifyEmbed";

export function CatalogArticle({
  piece,
  crumb,
  newer,
  older,
}: {
  piece: CatalogPiece;
  crumb: { href: string; label: string };
  newer: CatalogPiece | null;
  older: CatalogPiece | null;
}) {
  const first = piece.tracks[0];
  const cover = piece.cover || (first ? coverFromUri(first.uri) : null);
  const caption = piece.kind === "listicle" ? "tracks, ranked" : "tracks, her order";
  const spotify = { embed: piece.embedUrl, open: piece.url, credit: "Spotify" };

  return (
    <article className="page" data-playlist-id={piece.id}>
      <p className="kicker">
        <Link href={crumb.href}>{crumb.label}</Link> · {formatStamp(piece.date)}
        {piece.trackCount > 0 ? ` · ${piece.trackCount} tracks` : ""}
      </p>
      <div className="article-grid">
        <div>
          <h1 className="page-title">{piece.title}</h1>
          <p className="lede">{piece.dek}</p>
          <AuthorByline />
          {piece.apple ? (
            <Player title={piece.title} kind="playlist" spotify={spotify} apple={piece.apple} height={420} eager />
          ) : (
            <SpotifyEmbed title={`${piece.title} on Spotify`} src={piece.embedUrl} eager height={420} />
          )}
          <div className="prose">
            {piece.paragraphs[0] ? (
              <p>
                <RichText text={piece.paragraphs[0]} />
              </p>
            ) : null}
            {piece.pull.trim() ? (
              <blockquote className="pull">
                <RichText text={piece.pull} />
              </blockquote>
            ) : null}
            {piece.paragraphs.slice(1).map((paragraph, index) => (
              <p key={`${index}-${paragraph.slice(0, 24)}`}>
                <RichText text={paragraph} />
              </p>
            ))}
          </div>
        </div>
        <aside className="scrap side-card">
          {piece.trackCount > 0 ? (
            <>
              <p className="rating-num">{piece.trackCount}</p>
              <p className="rating-caption">{caption}</p>
            </>
          ) : null}
          <p className="year-mark">{piece.stamp}</p>
          {cover ? (
            <Sleeve src={cover} alt={first ? `${first.artist} - ${first.title}` : piece.title} />
          ) : null}
          {first ? (
            <>
              <p className="kicker">{piece.kind === "playlist" ? "Opener" : "Number one"}</p>
              <p>
                <a href={first.href} target="_blank" rel="noopener noreferrer">
                  {first.title}
                </a>
              </p>
              <p className="byline">{first.artist}</p>
            </>
          ) : null}
          <p>
            <a href={piece.url} target="_blank" rel="noopener noreferrer">
              Open in Spotify
            </a>
          </p>
          {piece.apple ? (
            <p>
              <a href={piece.apple.open} target="_blank" rel="noopener noreferrer">
                Open in Apple Music
              </a>
            </p>
          ) : null}
        </aside>
      </div>
      {piece.tracks.length > 0 ? (
        <RankedTracks
          tracks={piece.tracks}
          name={piece.title}
          heading={piece.kind === "playlist" ? "The tracklist" : "The full ranking"}
          mode={piece.kind === "playlist" ? "playlist" : "listicle"}
        />
      ) : null}
      <div className="more-row">
        {newer ? <Link href={newer.path}>Newer · {newer.title}</Link> : <Link href={crumb.href}>Back to {crumb.label}</Link>}
        {older ? <Link href={older.path}>Older · {older.title}</Link> : <span />}
      </div>
      <CommentThread target={`${piece.kind}:${piece.slug}`} />
    </article>
  );
}
