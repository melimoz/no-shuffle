import Link from "next/link";
import { AuthorByline } from "@/components/AuthorByline";
import { coverFromUri } from "@/lib/artwork";
import type { CatalogPiece } from "@/lib/catalog";
import { formatStamp } from "@/lib/format";
import { fetchSpotifyCover } from "@/lib/spotify-artwork";
import { totalRuntime } from "@/lib/tracks";
import { CommentThread } from "./CommentThread";
import { Player } from "./Player";
import { RichText } from "./RichText";
import { RankedTracks } from "./RankedTracks";
import { Sleeve } from "./Sleeve";
import { SpotifyEmbed } from "./SpotifyEmbed";

export async function CatalogArticle({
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
  const last = piece.tracks.length > 1 ? piece.tracks[piece.tracks.length - 1] : null;
  const runtime = totalRuntime(piece.tracks, piece.trackCount);
  const cover = piece.cover || (first ? coverFromUri(first.uri) : null);
  const caption = piece.kind === "listicle" ? "tracks, ranked" : "tracks, her order";
  const spotify = { embed: piece.embedUrl, open: piece.url, credit: "Spotify" };

  const keyTrackItems =
    piece.keyTracks && piece.keyTracks.length > 0
      ? await Promise.all(
          piece.keyTracks.map(async (item) => {
            const track = piece.tracks[item.position - 1];
            if (!track) return null;
            let art = coverFromUri(track.uri);
            if (!art && track.uri) {
              const id = track.uri.split(":").pop();
              if (id) {
                art = await fetchSpotifyCover("track", id).catch(() => null);
              }
            }
            return { item, track, art };
          }),
        )
      : [];
  const resolvedKeyTracks = keyTrackItems.filter(
    (entry): entry is NonNullable<typeof entry> => entry !== null,
  );

  return (
    <article className="page" data-playlist-id={piece.id}>
      <p className="kicker">
        <Link href={crumb.href}>{crumb.label}</Link> · {formatStamp(piece.date)}
        {piece.trackCount > 0 ? ` · ${piece.trackCount} tracks` : ""}
        {runtime ? ` · ${runtime}` : ""}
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
            <div className="side-section">
              <p className="kicker">{piece.kind === "playlist" ? "Opener" : "Number one"}</p>
              <p className="side-track-title">
                <a href={first.href} target="_blank" rel="noopener noreferrer">
                  {first.title}
                </a>
              </p>
              <p className="byline">{first.artist}</p>
            </div>
          ) : null}
          {piece.kind === "playlist" && last ? (
            <div className="side-section">
              <p className="kicker">Closer</p>
              <p className="side-track-title">
                <a href={last.href} target="_blank" rel="noopener noreferrer">
                  {last.title}
                </a>
              </p>
              <p className="byline">{last.artist}</p>
            </div>
          ) : null}
          {runtime ? (
            <div className="side-section">
              <p className="kicker">Runtime</p>
              <p className="side-runtime">{runtime}</p>
            </div>
          ) : null}
          {piece.kind === "playlist" ? (
            <div className="side-section">
              <Link
                href="/archive"
                style={{
                  display: "block",
                  textDecoration: "none",
                  background: "#061a12",
                  color: "#f6f4ef",
                  border: "2px solid #009963",
                  padding: "0.75rem 0.85rem",
                }}
              >
                <span
                  style={{
                    display: "inline-block",
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.62rem",
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: "#009963",
                    marginBottom: "0.3rem",
                  }}
                >
                  The Vault · 2006–2026
                </span>
                <span
                  style={{
                    display: "block",
                    fontSize: "1.05rem",
                    fontWeight: 800,
                    lineHeight: 1.15,
                    letterSpacing: "0.01em",
                    color: "#f6f4ef",
                  }}
                >
                  Monthly Playlists Archive
                </span>
                <span
                  style={{
                    display: "block",
                    fontSize: "0.78rem",
                    lineHeight: 1.35,
                    color: "rgba(246, 244, 239, 0.78)",
                    marginTop: "0.28rem",
                    marginBottom: "0.6rem",
                  }}
                >
                  Two decades of sequenced mixes, all in one place.
                </span>
                <span
                  style={{
                    display: "inline-block",
                    background: "#009963",
                    color: "#061a12",
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.66rem",
                    fontWeight: 800,
                    letterSpacing: "0.07em",
                    textTransform: "uppercase",
                    padding: "0.26rem 0.55rem",
                  }}
                >
                  Browse →
                </span>
              </Link>
            </div>
          ) : null}
        </aside>
      </div>
      {resolvedKeyTracks.length > 0 ? (
        <section className="key-tracks-box" aria-label="Key tracks">
          <div className="key-tracks-head">
            <span>Key Tracks</span>
            <span>
              {resolvedKeyTracks.length} {resolvedKeyTracks.length === 1 ? "Pick" : "Picks"}
            </span>
          </div>
          <div className="key-tracks-list">
            {resolvedKeyTracks.map(({ item, track, art }) => (
              <div className="key-track-item" key={item.position}>
                <div className="key-track-copy">
                  <p className="key-track-meta">
                    <span className="key-track-num">
                      {String(item.position).padStart(2, "0")}
                    </span>{" "}
                    <a href={track.href} target="_blank" rel="noopener noreferrer">
                      {track.title}
                    </a>{" "}
                    <span className="key-track-artist"> - {track.artist}</span>
                  </p>
                  <p className="key-track-note">{item.note}</p>
                </div>
                {art ? (
                  <a
                    href={track.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="key-track-art-link"
                    aria-label={`Listen to ${track.title} by ${track.artist} on Spotify`}
                  >
                    <img src={art} alt="" className="key-track-art" />
                  </a>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}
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
