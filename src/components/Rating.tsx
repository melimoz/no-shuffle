import type { Rating as RatingValue, Verdict } from "@/lib/content";
import { formatKeepers } from "@/lib/format";

export const VERDICT_CLASS: Record<Verdict, string> = {
  "ON REPEAT": "verdict-top",
  PLAYLISTED: "verdict-playlist",
  "WORTH A SPIN": "verdict-spin",
  BACKGROUND: "verdict-bg",
  "SKIP IT": "verdict-skip",
  "BOOK THE FLIGHT": "verdict-top",
  "DON'T MISS": "verdict-playlist",
  "WORTH THE TICKET": "verdict-spin",
  "JUST OK": "verdict-bg",
  "COULD'VE SKIPPED": "verdict-skip",
};

export function Rating({
  rating,
  compact = false,
  detail = false,
}: {
  rating: RatingValue;
  compact?: boolean;
  detail?: boolean;
}) {
  if (!rating.verdict) return null;
  const tags = rating.sideTags ?? [];
  const skips = formatKeepers(rating.skips, detail);
  return (
    <div className={compact ? "verdict-lock is-compact" : "verdict-lock"}>
      <p className={`verdict ${VERDICT_CLASS[rating.verdict]}`}>{rating.verdict}</p>
      {tags.length ? (
        <ul className="side-tags">
          {tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      ) : null}
      {skips ? <p className="skip-count">{skips}</p> : null}
    </div>
  );
}
