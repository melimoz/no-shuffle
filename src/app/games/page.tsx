import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";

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
    href: "/games/odd-one-out",
    kicker: "Playlists",
    title: "Odd One Out",
    blurb: "Three tracks belong on the same No Shuffle playlist. One is an intruder. Spot it.",
    cta: "Play Odd One Out →",
  },
  {
    href: "/games/lyric-match",
    kicker: "Lyric Bank",
    title: "Lyric Match",
    blurb: "A line from the No Shuffle Lyric Bank and four songs. Pick the track it belongs to.",
    cta: "Play Lyric Match →",
  },
];

export default function GamesPage() {
  return (
    <div className="page">
      <PageIntro
        kicker="No Shuffle · Arcade"
        title="Games"
        lede="Quick music games pulled straight from the playlists, reviews, and Lyric Bank."
      />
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
