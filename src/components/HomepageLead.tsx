import Link from "next/link";
import { Player, ServiceToggle } from "./Player";
import { Rating } from "./Rating";
import { YearCenterpiece } from "./YearCenterpiece";
import type { CatalogPiece } from "@/lib/catalog";
import { CATEGORY_LABEL, postCover, visibleRating } from "@/lib/content";
import { mediaLinks } from "@/lib/embeds";
import { formatStamp } from "@/lib/format";
import { LiveMark } from "./LiveMark";
import type { publishedLead } from "@/lib/published";

const primaryCtaStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "0.52rem 1.15rem",
  background: "var(--moss-deep, #0f5b3f)",
  color: "#f7f4ee",
  fontFamily: "var(--font-mono)",
  fontSize: "0.75rem",
  fontWeight: 600,
  letterSpacing: "0.06em",
  textTransform: "uppercase" as const,
  textDecoration: "none",
  border: "1px solid var(--moss-deep, #0f5b3f)",
  whiteSpace: "nowrap" as const,
};

export function HomepageLead({
  lead,
  heading,
  listicles,
}: {
  lead: Awaited<ReturnType<typeof publishedLead>>;
  heading: string;
  listicles?: CatalogPiece[];
}) {
  if (lead.kind === "listicle") {
    return <YearCenterpiece piece={lead.piece} heading={heading} allListicles={listicles} />;
  }

  if (lead.kind === "playlist") {
    const piece = lead.piece;
    const media = piece.id
      ? mediaLinks({
          kind: "playlist",
          title: piece.title,
          spotifyId: piece.id,
          appleUrl: piece.appleUrl,
        })
      : null;

    return (
      <section className="feature-year" aria-labelledby="homepage-lead-title">
        <div className="centerpiece">
          <div className={media ? "centerpiece-grid" : undefined}>
            <div
              className="centerpiece-copy"
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "1.5rem",
              }}
            >
              <div>
                <div className="centerpiece-meta">
                  <p className="sticker">
                    {piece.stamp || "PLAYLIST"} ·{" "}
                    {piece.trackCount > 0 ? `${piece.trackCount} tracks` : formatStamp(piece.date)}
                  </p>
                  <h2 id="homepage-lead-title">
                    <Link href={piece.path} style={{ color: "inherit", textDecoration: "none" }}>
                      {piece.title}
                    </Link>
                  </h2>
                </div>
                <p
                  className="lede"
                  style={{
                    marginTop: "1rem",
                    fontSize: "1.12rem",
                    lineHeight: 1.5,
                    color: "rgba(247, 244, 238, 0.92)",
                  }}
                >
                  {piece.dek}
                </p>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                <p className="byline" style={{ margin: 0 }}>
                  {piece.subtitle || "Melissa Shain"}
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.75rem" }}>
                  <Link href={piece.path} style={primaryCtaStyle}>
                    {piece.tracks.length > 0 ? "Listen & search tracklist →" : "Open playlist →"}
                  </Link>
                  {media ? (
                    <ServiceToggle
                      title={media.title}
                      spotify={media.spotify}
                      apple={media.apple}
                      bandcamp={media.bandcamp}
                    />
                  ) : null}
                </div>
              </div>
            </div>
            {media ? (
              <Player
                title={media.title}
                kind={media.kind}
                spotify={media.spotify}
                apple={media.apple}
                bandcamp={media.bandcamp}
                eager
                hideToggle
              />
            ) : null}
          </div>
        </div>
      </section>
    );
  }

  const post = lead.post;
  const href = `/reviews/${post.slug}`;
  const media = post.media ? mediaLinks(post.media) : null;
  const cover = postCover(post);
  const rating = visibleRating(post);

  return (
    <section className="feature-year" aria-labelledby="homepage-lead-title">
      <div className="centerpiece">
        <div className={media ? "centerpiece-grid" : undefined}>
          <div
            className="centerpiece-copy"
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: "1.25rem",
            }}
          >
            <div>
              <div className="centerpiece-meta">
                {post.category === "live" && post.live ? (
                  <LiveMark show={post.live} />
                ) : (
                  <p className="sticker">
                    {CATEGORY_LABEL[post.category]} · {formatStamp(post.date)}
                  </p>
                )}
                <h2 id="homepage-lead-title">
                  <Link href={href} style={{ color: "inherit", textDecoration: "none" }}>
                    {post.title}
                  </Link>
                </h2>
              </div>

              <div
                style={
                  cover
                    ? {
                        display: "grid",
                        gridTemplateColumns: "112px 1fr",
                        gap: "1rem",
                        alignItems: "center",
                        marginTop: "1.1rem",
                      }
                    : { marginTop: "1rem" }
                }
              >
                {cover ? (
                  <Link href={href} aria-label={`Read ${post.title}`} style={{ display: "block" }}>
                    <img
                      src={cover}
                      alt={`${post.artist} - ${post.work}`}
                      style={{
                        width: "112px",
                        height: "112px",
                        objectFit: "cover",
                        display: "block",
                        borderRadius: "4px",
                        border: "1px solid rgba(255,255,255,0.14)",
                      }}
                    />
                  </Link>
                ) : null}
                <p
                  className="lede"
                  style={{
                    margin: 0,
                    fontSize: "1.12rem",
                    lineHeight: 1.5,
                    color: "rgba(247, 244, 238, 0.92)",
                  }}
                >
                  {post.dek}
                </p>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.75rem" }}>
                <p className="byline" style={{ margin: 0 }}>
                  {[post.artist, post.work].filter(Boolean).join(" - ")}
                </p>
                {rating ? <Rating rating={rating} compact /> : null}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.75rem" }}>
                <Link href={href} style={primaryCtaStyle}>
                  Read it →
                </Link>
                {media ? (
                  <ServiceToggle
                    title={media.title}
                    spotify={media.spotify}
                    apple={media.apple}
                    bandcamp={media.bandcamp}
                  />
                ) : null}
              </div>
            </div>
          </div>

          {media ? (
            <Player
              title={media.title}
              kind={media.kind}
              spotify={media.spotify}
              apple={media.apple}
              bandcamp={media.bandcamp}
              eager
              hideToggle
            />
          ) : null}
        </div>
      </div>
    </section>
  );
}
