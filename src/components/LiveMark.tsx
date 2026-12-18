import { formatLiveLine } from "@/lib/format";
import type { LiveShow } from "@/lib/content";

export function LiveMark({ show }: { show: LiveShow }) {
  const line = formatLiveLine(show);
  return (
    <p className="live-mark">
      <span className="live-badge">Live</span>
      {line ? <span className="live-meta">{line}</span> : null}
    </p>
  );
}
