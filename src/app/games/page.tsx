import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Games",
  description: "Music games built from No Shuffle playlists, reviews, and lyric notes.",
  alternates: { canonical: "/games" },
};

const GAMES = [
  {
    href: "/shuffle-grid",
    kicker: "Daily Grid",
    title: "Shuffle Grid",
    blurb: "Match songs to intersecting musical clues. One fresh grid at a time.",
    cta: "Play Shuffle Grid →",
  },
  {
    href: "/odd-one-out",
    kicker: "Playlists",
    title: "Odd One Out",
    blurb: "Three tracks belong on the same No Shuffle playlist. One is an intruder. Spot it.",
    cta: "Play Odd One Out →",
  },
  {
    href: "/lyric-match",
    kicker: "Lyric Bank",
    title: "Lyric Match",
    blurb: "A line from the No Shuffle Lyric Bank and four songs. Pick the track it belongs to.",
    cta: "Play Lyric Match →",
  },
];

export default function GamesPage() {
  return (
    <div className="page">
      <header
        style={{
          margin: "0 0 1.25rem",
          padding: "0.9rem 1.15rem",
          background: "#061a12",
          color: "#f6f4ef",
          border: "2px solid #009963",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1rem",
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "0.5rem",
              marginBottom: "0.35rem",
              fontFamily: "var(--font-mono)",
              fontSize: "0.66rem",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            <span
              style={{
                background: "#009963",
                color: "#061a12",
                fontWeight: 800,
                padding: "0.12rem 0.45rem",
              }}
            >
              No Shuffle · Arcade
            </span>
            <span style={{ opacity: 0.78 }}>By Melissa Shain</span>
            <span style={{ opacity: 0.45 }}>·</span>
            <span style={{ color: "#009963", fontWeight: 700 }}>
              3 Games Live
            </span>
          </div>

          <h1
            style={{
              margin: 0,
              fontSize: "clamp(1.7rem, 4.5vw, 2.35rem)",
              fontWeight: 900,
              lineHeight: 0.95,
              letterSpacing: "-0.03em",
              textTransform: "uppercase",
            }}
          >
            <span>NO SHUFFLE </span>
            <span style={{ color: "#009963" }}>GAMES</span>
          </h1>

          <p
            style={{
              margin: "0.35rem 0 0",
              fontFamily: "var(--font-mono)",
              fontSize: "0.72rem",
              lineHeight: 1.35,
              color: "rgba(246, 244, 239, 0.84)",
            }}
          >
            Quick music games pulled straight from the playlists, reviews, and
            Lyric Bank.
          </p>
        </div>

        {/* Crisp 3-tile arcade mark */}
        <div
          aria-hidden="true"
          style={{
            flexShrink: 0,
            display: "grid",
            gridTemplateColumns: "repeat(3, 16px)",
            gap: "4px",
            padding: "7px",
            background: "#f6f4ef",
            border: "2px solid #009963",
            alignItems: "end",
            height: "52px",
          }}
        >
          <span style={{ display: "block", height: "22px", background: "#061a12" }} />
          <span style={{ display: "block", height: "34px", background: "#009963" }} />
          <span style={{ display: "block", height: "16px", background: "#061a12" }} />
        </div>
      </header>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: "1rem",
          marginTop: "1rem",
        }}
      >
        {GAMES.map((game) => (
          <Link
            key={game.href}
            href={game.href}
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: "0.75rem",
              textDecoration: "none",
              background: "#061a12",
              color: "#f6f4ef",
              border: "2px solid #009963",
              padding: "1.2rem 1.25rem",
            }}
          >
            <div>
              <p
                style={{
                  margin: "0 0 0.35rem",
                  fontFamily: "var(--mono)",
                  fontSize: "0.68rem",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "#009963",
                }}
              >
                {game.kicker}
              </p>
              <h2
                style={{
                  margin: "0 0 0.45rem",
                  fontSize: "1.45rem",
                  fontWeight: 800,
                  lineHeight: 1.15,
                  color: "#f6f4ef",
                }}
              >
                {game.title}
              </h2>
              <p
                style={{
                  margin: 0,
                  fontSize: "0.94rem",
                  lineHeight: 1.45,
                  color: "rgba(246, 244, 239, 0.82)",
                }}
              >
                {game.blurb}
              </p>
            </div>
            <span
              style={{
                display: "inline-block",
                alignSelf: "flex-start",
                background: "#009963",
                color: "#061a12",
                fontFamily: "var(--mono)",
                fontSize: "0.68rem",
                fontWeight: 800,
                letterSpacing: "0.07em",
                textTransform: "uppercase",
                padding: "0.3rem 0.65rem",
              }}
            >
              {game.cta}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
