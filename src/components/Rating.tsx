import type { Rating as RatingValue, Verdict } from "@/lib/content";

export const VERDICT_CLASS: Record<Verdict, string> = {
  "ON REPEAT": "verdict-top",
  "NO SKIPS": "verdict-album",
  PLAYLISTED: "verdict-playlist",
  "WORTH A SPIN": "verdict-spin",
  BACKGROUND: "verdict-bg",
  "SKIP IT": "verdict-skip",
};

export function Rating({ rating, compact = false }: { rating: RatingValue; compact?: boolean }) {
  const tags = rating.sideTags ?? [];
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
      {rating.skips?.trim() ? <p className="skip-count">{rating.skips.trim()}</p> : null}
    </div>
  );
}
