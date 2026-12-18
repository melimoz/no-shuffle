import type { Rating as RatingValue } from "@/lib/content";

export function Rating({ rating, compact = false }: { rating: RatingValue; compact?: boolean }) {
  return (
    <div className={compact ? "rating rating-compact" : "rating"}>
      {rating.dubs != null ? (
        <p className="rating-num">
          <span>{rating.dubs}</span>
          <small>/11</small>
        </p>
      ) : null}
      <p className="rating-caption">{rating.dubs != null ? "copies I'd dub" : "filed under"}</p>
      <p className="stamp">{rating.stamp}</p>
    </div>
  );
}
