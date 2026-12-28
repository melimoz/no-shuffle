import type { Metadata } from "next";
import Link from "next/link";
import { getAllGamesQuickStats, type GameQuickStats, type GameSlug } from "@/lib/game-scores";
import { listLyrics } from "@/lib/lyrics";
import { publishedListicles, publishedPlaylists } from "@/lib/published";
import { getActiveShuffleGridBestScore, listShuffleGrids } from "@/lib/shuffle-grid-db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Games · No Shuffle Arcade",
  description:
    "Free music games from No Shuffle: Shuffle Grid, Cover Art, Lyric Match, Odd One Out, and Timeline.",
  alternates: { canonical: "/games" },
  openGraph: {
    title: "Games · No Shuffle Arcade",
    description:
      "Play Shuffle Grid, Cover Art, Lyric Match, Odd One Out, and Timeline.",
    url: "/games",
  },
};
const SHUFFLE_GRID_IMAGE = "https://noshuffle.net/api/site-media/post-5ee549314408";

const GAME_META: Record<
  GameSlug,
  {
    label: string;
    href: string;
    scoreCaption: string;
    scoreSuffix: string;
    secondaryLabel: string;
    secondarySuffix: string;
  }
> = {
  "shuffle-grid": {
    label: "Shuffle Grid",
    href: "/shuffle-grid",
    scoreCaption: "All-time best",
    scoreSuffix: "/9",
    secondaryLabel: "This week",
    secondarySuffix: "/9",
  },
  "odd-one-out": {
    label: "Odd One Out",
    href: "/odd-one-out",
    scoreCaption: "Top score",
    scoreSuffix: "",
    secondaryLabel: "Best streak",
    secondarySuffix: "",
  },
  "lyric-match": {
    label: "Lyric Match",
    href: "/lyric-match",
    scoreCaption: "Top score",
    scoreSuffix: "",
    secondaryLabel: "Best streak",
    secondarySuffix: "",
  },
  "cover-art": {
    label: "Cover Art",
    href: "/cover-art",
    scoreCaption: "Top score",
    scoreSuffix: "",
    secondaryLabel: "Best streak",
    secondarySuffix: "",
  },
  timeline: {
    label: "Timeline",
    href: "/timeline",
    scoreCaption: "Top run",
    scoreSuffix: "",
    secondaryLabel: "Best streak",
    secondarySuffix: "",
  },
};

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

function CoverIcon() {
  return (
    <div
      aria-hidden="true"
      style={{
        flexShrink: 0,
        position: "relative",
        width: "58px",
        height: "58px",
        padding: "8px",
        background: "#f6f4ef",
        border: "2px solid #009963",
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
            width: "24px",
            height: "24px",
            borderRadius: "999px",
            background: "#009963",
            bottom: "-6px",
            right: "-6px",
          }}
        />
        <span
          style={{
            position: "absolute",
            inset: "5px",
            border: "2px dashed #f6f4ef",
          }}
        />
      </div>
    </div>
  );
}

function TimelineIcon() {
  return (
    <div
      aria-hidden="true"
      style={{
        flexShrink: 0,
        position: "relative",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "58px",
        height: "58px",
        padding: "8px 7px",
        background: "#f6f4ef",
        border: "2px solid #009963",
      }}
    >
      <span
        style={{
          position: "absolute",
          left: "12px",
          top: "11px",
          bottom: "11px",
          width: "2px",
          background: "#061a12",
        }}
      />
      {[
        { dot: "#061a12", width: "24px", bar: "#061a12" },
        { dot: "#009963", width: "28px", bar: "#009963" },
        { dot: "#061a12", width: "18px", bar: "#061a12" },
      ].map((row, idx) => (
        <div
          key={idx}
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            gap: "5px",
          }}
        >
          <span
            style={{
              display: "block",
              width: "11px",
              height: "11px",
              borderRadius: "999px",
              background: row.dot,
              border: "2px solid #f6f4ef",
              flexShrink: 0,
            }}
          />
          <span
            style={{
              display: "block",
              height: "6px",
              width: row.width,
              background: row.bar,
            }}
          />
        </div>
      ))}
    </div>
  );
}

export default async function GamesPage() {
  const [grids, playlists, listicles, lyrics, allStats, activeGridStats] = await Promise.all([
    listShuffleGrids().catch(() => []),
    publishedPlaylists().catch(() => []),
    publishedListicles().catch(() => []),
    listLyrics().catch(() => []),
    getAllGamesQuickStats().catch(() => [] as GameQuickStats[]),
    getActiveShuffleGridBestScore().catch(() => ({
      boardId: "",
      boardNumber: 1,
      bestScore: null as number | null,
    })),
  ]);

  const gridCount = grids.length;
  const mixCount = [...playlists, ...listicles].filter(
    (item) => Array.isArray(item.tracks) && item.tracks.length >= 3,
  ).length;
  const activeLyricCount = lyrics.filter((l) => l.active && l.lyric.trim()).length;

  const statsByGame = new Map<GameSlug, GameQuickStats>();
  for (const row of allStats) {
    statsByGame.set(row.game, row);
  }

  const orderedSlugs: GameSlug[] = [
    "shuffle-grid",
    "odd-one-out",
    "lyric-match",
    "cover-art",
    "timeline",
  ];

  const totalPlays = allStats.reduce((sum, item) => sum + item.plays, 0);

  return (
    <div className="page">
      <style>{`
        .arcade-secondary-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 1.25rem;
          margin-bottom: 1.5rem;
        }
        .arcade-stats-grid {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 0.75rem;
        }
        @media (max-width: 1020px) {
          .arcade-stats-grid {
            grid-template-columns: repeat(auto-fit, minmax(185px, 1fr));
          }
        }
        @media (max-width: 680px) {
          .arcade-secondary-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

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
              5 Games Live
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

      {/* Quick-play games 2x2 grid */}
      <div className="arcade-secondary-grid">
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

        <Link
          href="/cover-art"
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
                Spot The Sleeve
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
                Cover Art
              </h2>
              <p
                style={{
                  margin: 0,
                  fontSize: "0.94rem",
                  lineHeight: 1.45,
                  color: "rgba(246, 244, 239, 0.82)",
                }}
              >
                Guess the song/artist from a zoomed-in crop of its cover art.
                Zoom out if you need a clue.
              </p>
            </div>
            <CoverIcon />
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
            Play Cover Art →
          </span>
        </Link>

        <Link
          href="/timeline"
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
                Release Order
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
                Timeline
              </h2>
              <p
                style={{
                  margin: 0,
                  fontSize: "0.94rem",
                  lineHeight: 1.45,
                  color: "rgba(246, 244, 239, 0.82)",
                }}
              >
                Put No Shuffle picks in chronological order. How well do you
                actually know the release dates?
              </p>
            </div>
            <TimelineIcon />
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
            Play Timeline →
          </span>
        </Link>
      </div>

      {/* Global Leaderboard Quick Stats */}
      <section
        style={{
          background: "#ffffff",
          color: "#061a12",
          border: "2px solid #061a12",
          boxShadow: "5px 5px 0 #009963",
          padding: "1.25rem 1.35rem",
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.5rem",
            borderBottom: "2px solid #061a12",
            paddingBottom: "0.7rem",
            marginBottom: "1rem",
          }}
        >
          <div>
            <p
              style={{
                margin: "0 0 0.15rem",
                fontFamily: "var(--font-mono)",
                fontSize: "0.66rem",
                fontWeight: 700,
                letterSpacing: "0.09em",
                textTransform: "uppercase",
                color: "#009963",
              }}
            >
              Global Leaderboard
            </p>
            <h2
              style={{
                margin: 0,
                fontSize: "1.35rem",
                fontWeight: 900,
                letterSpacing: "-0.02em",
                textTransform: "uppercase",
              }}
            >
              Arcade Quick Stats
            </h2>
          </div>
          <span
            style={{
              background: "#061a12",
              color: "#009963",
              fontFamily: "var(--font-mono)",
              fontSize: "0.68rem",
              fontWeight: 800,
              letterSpacing: "0.07em",
              padding: "0.28rem 0.65rem",
              textTransform: "uppercase",
            }}
          >
            {totalPlays} {totalPlays === 1 ? "posted score" : "posted scores"}
          </span>
        </div>

        <div className="arcade-stats-grid">
          {orderedSlugs.map((slug) => {
            const stat = statsByGame.get(slug);
            const meta = GAME_META[slug];
            const hasScores = (stat?.plays ?? 0) > 0;
            const secondaryText =
              slug === "shuffle-grid"
                ? activeGridStats.bestScore !== null
                  ? `This week (#${activeGridStats.boardNumber}): ${activeGridStats.bestScore}/9`
                  : `This week (#${activeGridStats.boardNumber}): --`
                : `${meta.secondaryLabel}: ${stat?.topStreak ?? 0}${meta.secondarySuffix}`;

            return (
              <Link
                key={slug}
                href={meta.href}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  textDecoration: "none",
                  background: hasScores ? "#f6f4ef" : "#ffffff",
                  color: "#061a12",
                  border: hasScores ? "2px solid #061a12" : "2px dashed rgba(6, 26, 18, 0.28)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "0.4rem",
                    background: hasScores ? "#061a12" : "#eef1ee",
                    color: hasScores ? "#f6f4ef" : "rgba(6, 26, 18, 0.72)",
                    padding: "0.42rem 0.65rem",
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.62rem",
                    fontWeight: 800,
                    letterSpacing: "0.05em",
                    textTransform: "uppercase",
                  }}
                >
                  <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {meta.label}
                  </span>
                  {hasScores && stat ? (
                    <span
                      style={{
                        color: "#009963",
                        fontSize: "0.58rem",
                        flexShrink: 0,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {stat.plays} {stat.plays === 1 ? "score" : "scores"}
                    </span>
                  ) : null}
                </div>

                {hasScores && stat ? (
                  <div
                    style={{
                      flex: 1,
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      gap: "0.6rem",
                      padding: "0.75rem 0.7rem 0.65rem",
                    }}
                  >
                    <div>
                      <span
                        style={{
                          display: "block",
                          fontFamily: "var(--font-mono)",
                          fontSize: "0.56rem",
                          fontWeight: 700,
                          letterSpacing: "0.07em",
                          textTransform: "uppercase",
                          color: "rgba(6, 26, 18, 0.55)",
                          marginBottom: "0.2rem",
                        }}
                      >
                        {meta.scoreCaption}
                      </span>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "baseline",
                          justifyContent: "space-between",
                          gap: "0.4rem",
                        }}
                      >
                        <span
                          style={{
                            fontFamily: "var(--font-mono)",
                            fontSize: "1.7rem",
                            fontWeight: 900,
                            lineHeight: 1,
                            letterSpacing: "-0.03em",
                            color: "#061a12",
                          }}
                        >
                          {stat.topScore}
                          <span style={{ fontSize: "0.95rem", opacity: 0.55 }}>{meta.scoreSuffix}</span>
                        </span>
                        {stat.topPlayer ? (
                          <span
                            style={{
                              background: "#009963",
                              color: "#061a12",
                              fontFamily: "var(--font-mono)",
                              fontSize: "0.6rem",
                              fontWeight: 800,
                              padding: "0.14rem 0.4rem",
                              maxWidth: "88px",
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            #1 {stat.topPlayer}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div
                      style={{
                        borderTop: "1px solid rgba(6, 26, 18, 0.14)",
                        paddingTop: "0.45rem",
                        display: "flex",
                        flexDirection: "column",
                        gap: "0.28rem",
                      }}
                    >
                      <span
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontSize: "0.62rem",
                          fontWeight: 700,
                          letterSpacing: "0.03em",
                          textTransform: "uppercase",
                          color: "rgba(6, 26, 18, 0.72)",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {secondaryText}
                      </span>
                      <span
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontSize: "0.6rem",
                          fontWeight: 800,
                          letterSpacing: "0.06em",
                          textTransform: "uppercase",
                          color: "#009963",
                          whiteSpace: "nowrap",
                        }}
                      >
                        View board →
                      </span>
                    </div>
                  </div>
                ) : (
                  <div
                    style={{
                      flex: 1,
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      gap: "0.6rem",
                      padding: "0.75rem 0.7rem 0.65rem",
                    }}
                  >
                    <div>
                      <span
                        style={{
                          display: "block",
                          fontFamily: "var(--font-mono)",
                          fontSize: "0.56rem",
                          fontWeight: 700,
                          letterSpacing: "0.07em",
                          textTransform: "uppercase",
                          color: "rgba(6, 26, 18, 0.4)",
                          marginBottom: "0.2rem",
                        }}
                      >
                        {meta.scoreCaption}
                      </span>
                      <div
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontSize: "1.45rem",
                          fontWeight: 800,
                          lineHeight: 1,
                          color: "rgba(6, 26, 18, 0.22)",
                        }}
                      >
                        --
                      </div>
                    </div>
                    <span
                      style={{
                        alignSelf: "flex-start",
                        fontFamily: "var(--font-mono)",
                        fontSize: "0.62rem",
                        fontWeight: 800,
                        letterSpacing: "0.06em",
                        textTransform: "uppercase",
                        color: "#009963",
                        whiteSpace: "nowrap",
                      }}
                    >
                      Claim #1 →
                    </span>
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
