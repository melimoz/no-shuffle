import Link from "next/link";

const MINI_GRID_PATTERN = [true, false, true, true, true, false, true, true, false];

export function GamesHubCard() {
  return (
    <section className="games-hub-card" aria-label="No Shuffle Games">
      <div className="games-hub-head" style={{ marginBottom: "0.65rem" }}>
        <p className="kicker" style={{ margin: 0, color: "#009963" }}>
          Play No Shuffle
        </p>
        <Link href="/games" className="games-hub-all">
          All games →
        </Link>
      </div>

      <div className="games-hub-list" style={{ display: "grid", gap: "0.45rem" }}>
        <Link
          href="/shuffle-grid"
          className="games-hub-row"
          style={{ padding: "0.48rem 0.65rem" }}
        >
          <div className="games-hub-mark is-grid" aria-hidden="true">
            {MINI_GRID_PATTERN.map((filled, idx) => (
              <span
                key={idx}
                style={{
                  background: filled ? "#009963" : "rgba(6, 26, 18, 0.14)",
                }}
              />
            ))}
          </div>
          <div className="games-hub-copy">
            <strong>Shuffle Grid</strong>
            <span>Weekly 3x3 music trivia grid</span>
          </div>
          <span className="games-hub-cta">Play →</span>
        </Link>

        <Link
          href="/odd-one-out"
          className="games-hub-row"
          style={{ padding: "0.48rem 0.65rem" }}
        >
          <div className="games-hub-mark is-odd" aria-hidden="true">
            <span style={{ background: "#061a12" }} />
            <span style={{ background: "#061a12" }} />
            <span style={{ background: "#061a12" }} />
            <span style={{ background: "#009963" }} />
          </div>
          <div className="games-hub-copy">
            <strong>Odd One Out</strong>
            <span>Spot the intruder</span>
          </div>
          <span className="games-hub-cta">Play →</span>
        </Link>

        <Link
          href="/lyric-match"
          className="games-hub-row"
          style={{ padding: "0.48rem 0.65rem" }}
        >
          <div className="games-hub-mark is-lyric" aria-hidden="true">
            <span />
            <span className="is-short" />
            <span className="is-accent" />
          </div>
          <div className="games-hub-copy">
            <strong>Lyric Match</strong>
            <span>Name the track</span>
          </div>
          <span className="games-hub-cta">Play →</span>
        </Link>

        <Link
          href="/cover-art"
          className="games-hub-row"
          style={{ padding: "0.48rem 0.65rem" }}
        >
          <div
            className="games-hub-mark"
            aria-hidden="true"
            style={{
              position: "relative",
              padding: "4px",
              background: "#f6f4ef",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                background: "#061a12",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <span
                style={{
                  position: "absolute",
                  width: "14px",
                  height: "14px",
                  borderRadius: "999px",
                  background: "#009963",
                  bottom: "-4px",
                  right: "-4px",
                }}
              />
              <span
                style={{
                  position: "absolute",
                  inset: "3px",
                  border: "1.5px dashed #f6f4ef",
                }}
              />
            </div>
          </div>
          <div className="games-hub-copy">
            <strong>Cover Art</strong>
            <span>Guess the song/artist</span>
          </div>
          <span className="games-hub-cta">Play →</span>
        </Link>

        <Link
          href="/timeline"
          className="games-hub-row"
          style={{ padding: "0.48rem 0.65rem" }}
        >
          <div
            className="games-hub-mark"
            aria-hidden="true"
            style={{
              position: "relative",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              padding: "5px 4px",
              background: "#f6f4ef",
            }}
          >
            <span
              style={{
                position: "absolute",
                left: "7px",
                top: "7px",
                bottom: "7px",
                width: "1.5px",
                background: "#061a12",
              }}
            />
            {[
              { dot: "#061a12", width: "13px", bar: "#061a12" },
              { dot: "#009963", width: "16px", bar: "#009963" },
              { dot: "#061a12", width: "10px", bar: "#061a12" },
            ].map((row, idx) => (
              <div
                key={idx}
                style={{
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  gap: "3px",
                }}
              >
                <span
                  style={{
                    display: "block",
                    width: "7px",
                    height: "7px",
                    borderRadius: "999px",
                    background: row.dot,
                    border: "1.5px solid #f6f4ef",
                    flexShrink: 0,
                  }}
                />
                <span
                  style={{
                    display: "block",
                    height: "3.5px",
                    width: row.width,
                    background: row.bar,
                  }}
                />
              </div>
            ))}
          </div>
          <div className="games-hub-copy">
            <strong>Timeline</strong>
            <span>Order the years</span>
          </div>
          <span className="games-hub-cta">Play →</span>
        </Link>
      </div>
    </section>
  );
}
