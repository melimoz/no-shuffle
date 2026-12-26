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

  const enrichedTracks =
    piece.tracks.length > 0
      ? await Promise.all(
          piece.tracks.map(async (track, index) => {
            if (index >= 10) return track;
            let art = coverFromUri(track.uri);
            if (!art && track.uri) {
              const id = track.uri.split(":").pop();
              if (id) {
                art = await fetchSpotifyCover("track", id).catch(() => null);
              }
            }
            return art ? ({ ...track, cover: art } as typeof track) : track;
          }),
        )
      : [];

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
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: "0.75rem",
              marginBottom: "0.65rem",
            }}
          >
            <div>
              {piece.trackCount > 0 ? (
                <>
                  <p className="rating-num" style={{ margin: 0, lineHeight: 0.95 }}>
                    {piece.trackCount}
                  </p>
                  <p className="rating-caption" style={{ margin: "0.2rem 0 0" }}>
                    {caption}
                    {runtime ? ` · ${runtime}` : ""}
                  </p>
                </>
              ) : runtime ? (
                <p className="rating-caption" style={{ margin: 0 }}>
                  {runtime}
                </p>
              ) : null}
            </div>
            <p className="year-mark" style={{ margin: 0 }}>
              {piece.stamp}
            </p>
          </div>
          {cover ? (
            <Sleeve src={cover} alt={first ? `${first.artist} - ${first.title}` : piece.title} />
          ) : null}
          {first ? (
            <div className="side-section" style={{ marginTop: "0.7rem", paddingTop: "0.65rem" }}>
              <p className="kicker" style={{ margin: "0 0 0.2rem" }}>
                {piece.kind === "playlist" ? "Opener" : "Number one"}
              </p>
              <p className="side-track-title" style={{ margin: 0, lineHeight: 1.25 }}>
                <a href={first.href} target="_blank" rel="noopener noreferrer">
                  {first.title}
                </a>
              </p>
              <p className="byline" style={{ margin: "0.15rem 0 0" }}>
                {first.artist}
              </p>
            </div>
          ) : null}
          {piece.kind === "playlist" && last ? (
            <div className="side-section" style={{ marginTop: "0.65rem", paddingTop: "0.65rem" }}>
              <p className="kicker" style={{ margin: "0 0 0.2rem" }}>
                Closer
              </p>
              <p className="side-track-title" style={{ margin: 0, lineHeight: 1.25 }}>
                <a href={last.href} target="_blank" rel="noopener noreferrer">
                  {last.title}
                </a>
              </p>
              <p className="byline" style={{ margin: "0.15rem 0 0" }}>
                {last.artist}
              </p>
            </div>
          ) : null}
          {piece.kind === "playlist" ? (
            <div className="side-section" style={{ marginTop: "0.75rem", paddingTop: "0.75rem" }}>
              <Link
                href="/archive"
                style={{
                  display: "block",
                  textDecoration: "none",
                  background: "#061a12",
                  color: "#f6f4ef",
                  border: "2px solid #009963",
                  padding: "0.65rem 0.75rem",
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
                    marginBottom: "0.25rem",
                  }}
                >
                  The Vault · 2006–2013
                </span>
                <span
                  style={{
                    display: "block",
                    fontSize: "1rem",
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
                    fontSize: "0.76rem",
                    lineHeight: 1.35,
                    color: "rgba(246, 244, 239, 0.78)",
                    marginTop: "0.2rem",
                    marginBottom: "0.55rem",
                  }}
                >
                  Years of sequenced mixes, all in one place.
                </span>
                <span
                  style={{
                    display: "inline-block",
                    background: "#009963",
                    color: "#061a12",
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.65rem",
                    fontWeight: 800,
                    letterSpacing: "0.07em",
                    textTransform: "uppercase",
                    padding: "0.24rem 0.52rem",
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
      {enrichedTracks.length > 0 ? (
        <RankedTracks
          tracks={enrichedTracks}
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
