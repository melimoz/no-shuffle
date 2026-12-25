import Link from "next/link";

const MINI_GRID_PATTERN = [true, false, true, true, true, false, true, true, false];

export function GamesHubCard() {
  return (
    <section className="games-hub-card" aria-label="No Shuffle Games">
      <div className="games-hub-head">
        <p className="kicker" style={{ margin: 0, color: "#009963" }}>
          Play No Shuffle
        </p>
        <Link href="/games" className="games-hub-all">
          All games →
        </Link>
      </div>

      <div className="games-hub-list">
        <Link href="/shuffle-grid" className="games-hub-row">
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

        <div className="games-hub-split">
          <Link href="/odd-one-out" className="games-hub-row is-compact-row">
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
          </Link>

          <Link href="/lyric-match" className="games-hub-row is-compact-row">
            <div className="games-hub-mark is-lyric" aria-hidden="true">
              <span />
              <span className="is-short" />
              <span className="is-accent" />
            </div>
            <div className="games-hub-copy">
              <strong>Lyric Match</strong>
              <span>Name the track</span>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
