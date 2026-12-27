import Link from "next/link";
import { TrackCover } from "@/components/TrackCover";
import { lyricCredit, type Lyric } from "@/lib/lyric-types";

export function LyricStrip({
  entry,
  preview = false,
}: {
  entry: Lyric | null;
  preview?: boolean;
}) {
  const listen = entry?.listenUrl || "";
  const showCover =
    entry &&
    entry.artist.trim() &&
    entry.song.trim() &&
    entry.artist.trim().toLowerCase() !== "artist" &&
    entry.song.trim().toLowerCase() !== "song";

  return (
    <section
      className={preview ? "lyric-band is-preview" : "lyric-band"}
      aria-label="Lyric of the day"
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <p
        className="lyric-kicker"
        style={{
          fontSize: "0.88rem",
          fontWeight: 700,
          letterSpacing: "0.08em",
          marginBottom: 0,
        }}
      >
        Lyric of the day
      </p>
      {entry ? (
        <>
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "1.5rem",
              margin: "0.85rem 0 1rem",
              padding: "0.85rem 0",
              borderTop: "1px solid rgba(247, 244, 238, 0.14)",
              borderBottom: "1px solid rgba(247, 244, 238, 0.14)",
            }}
          >
            <p
              className="lyric-quote"
              style={{
                maxWidth: "none",
                margin: 0,
                flex: 1,
                minWidth: 0,
                fontSize: "clamp(1.22rem, 1.9vw, 1.55rem)",
                lineHeight: 1.42,
              }}
            >
              {entry.lyric}
            </p>
            {showCover ? (
              <div
                style={{
                  flexShrink: 0,
                  border: "1px solid rgba(52, 211, 153, 0.45)",
                  padding: "4px",
                  background: "rgba(247, 249, 248, 0.06)",
                }}
              >
                <TrackCover title={entry.song} artist={entry.artist} size={144} />
              </div>
            ) : null}
          </div>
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
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.65rem", marginLeft: "auto" }}>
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
