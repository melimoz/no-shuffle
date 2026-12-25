import type { Metadata } from "next";
import Link from "next/link";
import { listLyrics } from "@/lib/lyrics";
import { publishedListicles, publishedPlaylists } from "@/lib/published";
import { listShuffleGrids } from "@/lib/shuffle-grid-db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Games",
  description: "Music games built from No Shuffle playlists, reviews, and lyric notes.",
  alternates: { canonical: "/games" },
};

const SHUFFLE_GRID_IMAGE = "https://noshuffle.net/api/site-media/post-5ee549314408";

function OddIcon() {
  return (
    <div
      aria-hidden="true"
      style={{
        flexShrink: 0,
        display: "grid",
        gridTemplateColumns: "repeat(2, 18px)",
        gridTemplateRows: "repeat(2, 18px)",
        gap: "4px",
        padding: "5px",
        background: "#f6f4ef",
        border: "2px solid #009963",
      }}
    >
      <span style={{ display: "block", background: "#061a12" }} />
      <span style={{ display: "block", background: "#061a12" }} />
      <span style={{ display: "block", background: "#061a12" }} />
      <span style={{ display: "block", background: "#009963" }} />
    </div>
  );
}

function LyricIcon() {
  return (
    <div
      aria-hidden="true"
      style={{
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: "4px",
        width: "52px",
        height: "52px",
        padding: "7px",
        background: "#f6f4ef",
        border: "2px solid #009963",
      }}
    >
      <span style={{ display: "block", height: "5px", width: "100%", background: "#061a12" }} />
      <span style={{ display: "block", height: "5px", width: "78%", background: "#009963" }} />
      <span style={{ display: "block", height: "5px", width: "90%", background: "#061a12" }} />
      <span style={{ display: "block", height: "5px", width: "55%", background: "#061a12" }} />
    </div>
  );
}

export default async function GamesPage() {
  const [grids, playlists, listicles, lyrics] = await Promise.all([
    listShuffleGrids().catch(() => []),
    publishedPlaylists().catch(() => []),
    publishedListicles().catch(() => []),
    listLyrics().catch(() => []),
  ]);

  const gridCount = grids.length;
  const mixCount = [...playlists, ...listicles].filter(
    (item) => Array.isArray(item.tracks) && item.tracks.length >= 3,
  ).length;
  const activeLyricCount = lyrics.filter((l) => l.active && l.lyric.trim()).length;

  return (
    <div className="page">
      <header
        style={{
          margin: "0 0 1.5rem",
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

      {/* Featured weekly game (light card with large preview image) */}
      <Link
        href="/shuffle-grid"
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1.5rem",
          textDecoration: "none",
          background: "#ffffff",
          color: "#061a12",
          border: "2px solid #061a12",
          boxShadow: "5px 5px 0 #009963",
          padding: "1.4rem 1.5rem",
          marginBottom: "1.35rem",
        }}
      >
        <div style={{ flex: "1 1 280px", minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "0.5rem",
              marginBottom: "0.5rem",
              fontFamily: "var(--font-mono)",
              fontSize: "0.68rem",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            <span
              style={{
                background: "#061a12",
                color: "#009963",
                padding: "0.14rem 0.48rem",
                fontWeight: 800,
              }}
            >
              Featured · Weekly
            </span>
            {gridCount > 0 ? (
              <span style={{ color: "rgba(6, 26, 18, 0.65)" }}>
                {gridCount} {gridCount === 1 ? "board" : "boards"} live
              </span>
            ) : null}
          </div>
          <h2
            style={{
              margin: "0 0 0.45rem",
              fontSize: "clamp(1.7rem, 3.2vw, 2.25rem)",
              fontWeight: 900,
              lineHeight: 1.05,
              color: "#061a12",
            }}
          >
            Shuffle Grid
          </h2>
          <p
            style={{
              margin: "0 0 1.05rem",
              fontSize: "0.98rem",
              lineHeight: 1.48,
              color: "rgba(6, 26, 18, 0.82)",
              maxWidth: "460px",
            }}
          >
            A 3x3 music trivia puzzle. Match every square using real release
            years, track lengths, genres, and title clues. Nine guesses, no
            repeats.
          </p>
          <span
            style={{
              display: "inline-block",
              background: "#009963",
              color: "#061a12",
              fontFamily: "var(--font-mono)",
              fontSize: "0.72rem",
              fontWeight: 800,
              letterSpacing: "0.07em",
              textTransform: "uppercase",
              padding: "0.4rem 0.85rem",
            }}
          >
            Play Shuffle Grid →
          </span>
        </div>

        <div
          style={{
            flex: "1 1 280px",
            maxWidth: "380px",
            width: "100%",
            border: "2px solid #061a12",
            background: "#f6f4ef",
            overflow: "hidden",
            lineHeight: 0,
          }}
        >
          <img
            src={SHUFFLE_GRID_IMAGE}
            alt="Shuffle Grid preview"
            style={{
              display: "block",
              width: "100%",
              height: "auto",
              objectFit: "cover",
            }}
          />
        </div>
      </Link>

      {/* Secondary quick-play games */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "1.25rem",
        }}
      >
        <Link
          href="/odd-one-out"
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: "1rem",
            textDecoration: "none",
            background: "#061a12",
            color: "#f6f4ef",
            border: "2px solid #009963",
            boxShadow: "5px 5px 0 #009963",
            padding: "1.25rem 1.3rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "1rem" }}>
            <div>
              <p
                style={{
                  margin: "0 0 0.35rem",
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.68rem",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "#009963",
                }}
              >
                Playlists
                {mixCount > 0 ? ` · ${mixCount} mixes` : ""}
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
                Odd One Out
              </h2>
              <p
                style={{
                  margin: 0,
                  fontSize: "0.94rem",
                  lineHeight: 1.45,
                  color: "rgba(246, 244, 239, 0.82)",
                }}
              >
                Three tracks belong on the same No Shuffle playlist. One is an
                intruder. Spot it.
              </p>
            </div>
            <OddIcon />
          </div>
          <span
            style={{
              display: "inline-block",
              alignSelf: "flex-start",
              background: "#009963",
              color: "#061a12",
              fontFamily: "var(--font-mono)",
              fontSize: "0.68rem",
              fontWeight: 800,
              letterSpacing: "0.07em",
              textTransform: "uppercase",
              padding: "0.3rem 0.65rem",
            }}
          >
            Play Odd One Out →
          </span>
        </Link>

        <Link
          href="/lyric-match"
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            gap: "1rem",
            textDecoration: "none",
            background: "#061a12",
            color: "#f6f4ef",
            border: "2px solid #009963",
            boxShadow: "5px 5px 0 #009963",
            padding: "1.25rem 1.3rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "1rem" }}>
            <div>
              <p
                style={{
                  margin: "0 0 0.35rem",
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.68rem",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "#009963",
                }}
              >
                Lyric Bank
                {activeLyricCount > 0 ? ` · ${activeLyricCount} lines` : ""}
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
                Lyric Match
              </h2>
              <p
                style={{
                  margin: 0,
                  fontSize: "0.94rem",
                  lineHeight: 1.45,
                  color: "rgba(246, 244, 239, 0.82)",
                }}
              >
                A line from the No Shuffle Lyric Bank and four songs. Pick the
                track it belongs to.
              </p>
            </div>
            <LyricIcon />
          </div>
          <span
            style={{
              display: "inline-block",
              alignSelf: "flex-start",
              background: "#009963",
              color: "#061a12",
              fontFamily: "var(--font-mono)",
              fontSize: "0.68rem",
              fontWeight: 800,
              letterSpacing: "0.07em",
              textTransform: "uppercase",
              padding: "0.3rem 0.65rem",
            }}
          >
            Play Lyric Match →
          </span>
        </Link>
      </div>
    </div>
  );
}
