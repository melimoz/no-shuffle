import Link from "next/link";
import { Player } from "./Player";
import { Rating } from "./Rating";
import { Sleeve } from "./Sleeve";
import { YearCenterpiece } from "./YearCenterpiece";
import { coverFor } from "@/lib/artwork";
import { CATEGORY_LABEL, visibleRating } from "@/lib/content";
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
  const post = lead.post;
  const media = post.media ? mediaLinks(post.media) : null;
  const cover = coverFor(post.media?.spotifyId);
  return (
    <section className="feature-year" aria-labelledby="homepage-lead-title">
      <div className="centerpiece">
        <div className={media ? "centerpiece-grid" : undefined}>
          <div>
            {post.category === "live" && post.live ? (
              <LiveMark show={post.live} />
            ) : (
              <p className="sticker">
                {CATEGORY_LABEL[post.category]} · {formatStamp(post.date)}
              </p>
            )}
            {cover ? <Sleeve src={cover} alt={`${post.artist} - ${post.work}`} /> : null}
            <h2 id="homepage-lead-title">{post.title}</h2>
            <p className="lede">{post.dek}</p>
            <p className="byline">
              {post.artist} - {post.work}
            </p>
            {visibleRating(post) ? <Rating rating={visibleRating(post)!} /> : null}
            <p>
              <Link href={`/reviews/${post.slug}`}>Read it</Link>
            </p>
          </div>
          {media ? <Player title={media.title} kind={media.kind} spotify={media.spotify} apple={media.apple} eager /> : null}
        </div>
      </div>
    </section>
  );
}
