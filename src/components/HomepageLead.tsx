import Link from "next/link";
import { Player } from "./Player";
import { Rating } from "./Rating";
import { Sleeve } from "./Sleeve";
import { YearCenterpiece } from "./YearCenterpiece";
import { coverFor } from "@/lib/artwork";
import { CATEGORY_LABEL } from "@/lib/content";
import { mediaLinks } from "@/lib/embeds";
import { albumSkips, formatStamp } from "@/lib/format";
import type { publishedLead } from "@/lib/published";

export function HomepageLead({ lead }: { lead: Awaited<ReturnType<typeof publishedLead>> }) {
  if (lead.kind === "listicle") return <YearCenterpiece piece={lead.piece} />;
  const post = lead.post;
  const media = post.media ? mediaLinks(post.media) : null;
  const cover = coverFor(post.media?.spotifyId);
  return (
    <section className="feature-year" aria-labelledby="homepage-lead-title">
      <div className="centerpiece">
        <div className={media ? "centerpiece-grid" : undefined}>
          <div>
            <p className="sticker">
              {CATEGORY_LABEL[post.category]} · {formatStamp(post.date)}
            </p>
            {cover ? <Sleeve src={cover} alt={`${post.artist} - ${post.work}`} /> : null}
            <h2 id="homepage-lead-title">{post.title}</h2>
            <p className="lede">{post.dek}</p>
            <p className="byline">
              {post.artist} - {post.work}
            </p>
            {post.category === "review" ? (
              <Rating rating={{ ...post.rating, skips: albumSkips(post.media?.kind, post.rating.skips) }} />
            ) : null}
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
