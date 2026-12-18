import type { PieceMark } from "@/lib/content";

export function PieceBadge({ mark }: { mark: PieceMark }) {
  return <span className={`piece-badge is-${mark.tone}`}>{mark.label}</span>;
}
