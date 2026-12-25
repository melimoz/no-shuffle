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
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "1.25rem",
              margin: "0.45rem 0 0.75rem",
            }}
          >
            <p className="lyric-quote" style={{ maxWidth: "none", margin: 0, flex: 1, minWidth: 0 }}>
              {entry.lyric}
            </p>
            {showCover ? (
              <div
                style={{
                  flexShrink: 0,
                  border: "1px solid rgba(52, 211, 153, 0.35)",
                  padding: "3px",
                  background: "rgba(247, 249, 248, 0.06)",
                }}
              >
                <TrackCover title={entry.song} artist={entry.artist} size={112} />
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
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.55rem", marginLeft: "auto" }}>
              {listen ? (
                <p className="lyric-listen" style={{ margin: 0 }}>
                  <a href={listen} target="_blank" rel="noopener noreferrer">
                    Listen ↗
                  </a>
                </p>
              ) : null}
              <Link
                href="/lyric-match"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "0.42rem 0.85rem",
                  border: "2px solid #009963",
                  background: "#009963",
                  color: "#061a12",
                  fontFamily: "var(--mono)",
                  fontSize: "0.7rem",
                  fontWeight: 800,
                  letterSpacing: "0.07em",
                  textTransform: "uppercase",
                  textDecoration: "none",
                  whiteSpace: "nowrap",
                  boxShadow: "2px 2px 0 #f6f4ef",
                }}
              >
                Play Lyric Match →
              </Link>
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
