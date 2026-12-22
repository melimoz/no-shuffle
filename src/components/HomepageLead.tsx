import Link from "next/link";
import { Player, ServiceToggle } from "./Player";
import { Rating } from "./Rating";
import { Sleeve } from "./Sleeve";
import { YearCenterpiece } from "./YearCenterpiece";
import { coverFromUri } from "@/lib/artwork";
import { CATEGORY_LABEL, postCover, visibleRating } from "@/lib/content";
import { mediaLinks } from "@/lib/embeds";
import { formatStamp } from "@/lib/format";
import { LiveMark } from "./LiveMark";
import type { publishedLead } from "@/lib/published";

export function HomepageLead({
  lead,
  heading,
}: {
  lead: Awaited<ReturnType<typeof publishedLead>>;
  heading: string;
}) {
  if (lead.kind === "listicle") return <YearCenterpiece piece={lead.piece} heading={heading} />;

  if (lead.kind === "playlist") {
    const piece = lead.piece;
    const cover = piece.cover || (piece.tracks[0] ? coverFromUri(piece.tracks[0].uri) : null);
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
            <div className="centerpiece-copy">
              <div className={cover ? "centerpiece-head" : "centerpiece-meta"}>
                {cover ? <Sleeve src={cover} alt={piece.title} /> : null}
                <div className="centerpiece-meta">
                  <p className="sticker">
                    {piece.stamp || "PLAYLIST"} ·{" "}
                    {piece.trackCount > 0 ? `${piece.trackCount} tracks` : formatStamp(piece.date)}
                  </p>
                  <h2 id="homepage-lead-title">{piece.title}</h2>
                </div>
              </div>
              <p className="lede">{piece.dek}</p>
              <div className="centerpiece-foot">
                <p className="byline">{piece.subtitle || "Melissa Shain"}</p>
                <Link className="centerpiece-cta" href={piece.path}>
                  {piece.tracks.length > 0 ? "Listen & search tracklist →" : "Open playlist →"}
                </Link>
              </div>
              {media ? (
                <div style={{ marginTop: "1rem" }}>
                  <ServiceToggle
                    title={media.title}
                    spotify={media.spotify}
                    apple={media.apple}
                    bandcamp={media.bandcamp}
                  />
                </div>
              ) : null}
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
  const media = post.media ? mediaLinks(post.media) : null;
  const cover = postCover(post);
  return (
    <section className="feature-year" aria-labelledby="homepage-lead-title">
      <div className="centerpiece">
        <div className={media ? "centerpiece-grid" : undefined}>
          <div className="centerpiece-copy">
            <div className={cover ? "centerpiece-head" : "centerpiece-meta"}>
              {cover ? <Sleeve src={cover} alt={`${post.artist} - ${post.work}`} /> : null}
              <div className="centerpiece-meta">
                {post.category === "live" && post.live ? (
                  <LiveMark show={post.live} />
                ) : (
                  <p className="sticker">
                    {CATEGORY_LABEL[post.category]} · {formatStamp(post.date)}
                  </p>
                )}
                <h2 id="homepage-lead-title">{post.title}</h2>
              </div>
            </div>
            <p className="lede">{post.dek}</p>
            <div className="centerpiece-foot">
              <p className="byline">
                {[post.artist, post.work].filter(Boolean).join(" - ")}
              </p>
              {visibleRating(post) ? <Rating rating={visibleRating(post)!} compact /> : null}
              <Link className="centerpiece-cta" href={`/reviews/${post.slug}`}>
                Read it →
              </Link>
            </div>
            {media ? (
              <div style={{ marginTop: "1rem" }}>
                <ServiceToggle
                  title={media.title}
                  spotify={media.spotify}
                  apple={media.apple}
                  bandcamp={media.bandcamp}
                />
              </div>
            ) : null}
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
