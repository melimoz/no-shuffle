import type { Rating as RatingValue } from "@/lib/content";

const INK: Record<RatingValue["verdict"], string> = {
  "ON REPEAT": "verdict-lime",
  "NO SKIPS": "verdict-yellow",
  "WORTH A SPIN": "verdict-blue",
  GROWER: "verdict-ink",
  PASS: "verdict-pass",
};

export function Rating({ rating, compact = false }: { rating: RatingValue; compact?: boolean }) {
  return (
    <div className={compact ? "verdict-lock is-compact" : "verdict-lock"}>
      <p className={`verdict ${INK[rating.verdict]}`}>{rating.verdict}</p>
      {rating.skips ? <p className="skip-count">{rating.skips}</p> : null}
    </div>
  );
}
