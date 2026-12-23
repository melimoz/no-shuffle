import Link from "next/link";
import { lyricCredit, type Lyric } from "@/lib/lyric-types";

export function LyricStrip({
  entry,
  preview = false,
}: {
  entry: Lyric | null;
  preview?: boolean;
}) {
  const listen = entry?.listenUrl || "";

  return (
    <section className={preview ? "lyric-band is-preview" : "lyric-band"} aria-label="Lyric of the day">
      <p
        className="lyric-kicker"
        style={{
          fontSize: "0.88rem",
          fontWeight: 700,
          letterSpacing: "0.08em",
        }}
      >
        Lyric of the day
      </p>
      {entry ? (
        <>
          <p className="lyric-quote">{entry.lyric}</p>
          <div
            className="lyric-foot"
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.75rem 1rem",
            }}
          >
            <p className="lyric-credit" style={{ margin: 0 }}>
              {lyricCredit(entry)}
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: "0.65rem", marginLeft: "auto" }}>
              {listen ? (
                <p className="lyric-listen" style={{ margin: 0 }}>
                  <a href={listen} target="_blank" rel="noopener noreferrer">
                    Listen ↗
                  </a>
                </p>
              ) : null}
              <Link
                href="/song-of-the-day"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "0.42rem 0.85rem",
                  border: "1px solid rgba(247, 244, 238, 0.45)",
                  background: "transparent",
                  color: "#f7f4ee",
                  fontFamily: "var(--mono)",
                  fontSize: "0.7rem",
                  fontWeight: 600,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  textDecoration: "none",
                  whiteSpace: "nowrap",
                }}
              >
                On rotation →
              </Link>
            </div>
          </div>
        </>
      ) : (
        <p className="lyric-empty">
          Add your first favorite line in{" "}
          {preview ? (
            <span>/studio</span>
          ) : (
            <Link href="/studio">/studio</Link>
          )}{" "}
          to start the daily rotation.
        </p>
      )}
    </section>
  );
}
