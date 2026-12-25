import Link from "next/link";
import type { Metadata } from "next";
import { ShuffleGridGame } from "@/components/ShuffleGridGame";
import { SongFeature } from "@/components/SongFeature";
import { pacificDayNumber } from "@/lib/format";
import { publishedRecentSongs, publishedSiteSettings } from "@/lib/published";
import { getActiveShuffleGrid, listPublicShuffleGrids } from "@/lib/shuffle-grid-db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shuffle Grid",
  description:
    "A 3x3 music puzzle. Match every square using real release years, track lengths, genres, and title clues.",
  alternates: { canonical: "/shuffle-grid" },
};

export default async function ShuffleGridPage({
  searchParams,
}: {
  searchParams: Promise<{ board?: string }>;
}) {
  const day = pacificDayNumber();
  const params = await searchParams;
  const [allBoards, recentList, settings] = await Promise.all([
    listPublicShuffleGrids().catch(() => []),
    publishedRecentSongs(7, day),
    publishedSiteSettings(),
  ]);
  const [song, ...recentSongs] = recentList;

  const requestedId =
    typeof params.board === "string" ? params.board.trim() : "";
  const matched = requestedId
    ? allBoards.find((b) => b.id === requestedId)
    : null;
  const board = matched
    ? {
        id: matched.id,
        number: matched.number,
        title: matched.title,
        rows: matched.rows,
        cols: matched.cols,
      }
    : await getActiveShuffleGrid();

  const sortedBoards = [...allBoards].sort((a, b) => b.number - a.number);

  const miniGrid = [
    true, false, true,
    false, true, true,
    true, false, false,
  ];

  return (
    <div className="page">
      {/* Slim editorial CSS banner */}
      <header
        style={{
          maxWidth: "760px",
          margin: "0 auto 1rem",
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
              Games · #{board.number}
            </span>
            <span style={{ opacity: 0.78 }}>By Melissa Shain</span>
            <span style={{ opacity: 0.45 }}>·</span>
            <span style={{ color: "#009963", fontWeight: 700 }}>
              Weekly Puzzle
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
            <span>SHUFFLE </span>
            <span style={{ color: "#009963" }}>GRID</span>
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
            Nine squares, nine guesses. Every pick is verified against iTunes
            metadata.
          </p>
        </div>

        {/* Crisp mini 3x3 grid mark */}
        <div
          aria-hidden="true"
          style={{
            flexShrink: 0,
            display: "grid",
            gridTemplateColumns: "repeat(3, 18px)",
            gridTemplateRows: "repeat(3, 18px)",
            gap: "3px",
            padding: "5px",
            background: "#f6f4ef",
            border: "2px solid #009963",
          }}
        >
          {miniGrid.map((filled, i) => (
            <span
              key={i}
              style={{
                display: "block",
                background: filled ? "#009963" : "#061a12",
              }}
            />
          ))}
        </div>
      </header>

      <ShuffleGridGame key={board.id} board={board} />

      {sortedBoards.length > 1 ? (
        <section
          aria-label="Play past grids"
          style={{
            maxWidth: "760px",
            margin: "1.5rem auto 0",
            padding: "1.1rem 1.25rem",
            border: "2px solid var(--moss-deep, #0f5b3f)",
            background: "#fff",
            boxShadow: "4px 4px 0 rgba(15, 91, 63, 0.1)",
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "baseline",
              justifyContent: "space-between",
              gap: "0.5rem",
              marginBottom: "0.85rem",
            }}
          >
            <h2
              style={{
                margin: 0,
                fontFamily: "var(--font-mono)",
                fontSize: "0.78rem",
                fontWeight: 700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "var(--moss-deep, #0f5b3f)",
              }}
            >
              More Shuffle Grids
            </h2>
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.7rem",
                opacity: 0.65,
              }}
            >
              {sortedBoards.length} boards available
            </span>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))",
              gap: "0.55rem",
            }}
          >
            {sortedBoards.map((item) => {
              const isCurrent = item.id === board.id;
              return (
                <Link
                  key={item.id}
                  href={`/shuffle-grid?board=${encodeURIComponent(item.id)}`}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.2rem",
                    padding: "0.65rem 0.8rem",
                    border: isCurrent
                      ? "2px solid var(--moss-deep, #0f5b3f)"
                      : "1px solid var(--line)",
                    background: isCurrent
                      ? "var(--moss-deep, #0f5b3f)"
                      : "#f7f4ee",
                    color: isCurrent ? "#f7f4ee" : "#111",
                    textDecoration: "none",
                  }}
                >
                  <span
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "0.4rem",
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.7rem",
                      fontWeight: 700,
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                    }}
                  >
                    <span>#{item.number}</span>
                    {item.active ? (
                      <span
                        style={{
                          fontSize: "0.6rem",
                          padding: "0.1rem 0.35rem",
                          background: isCurrent
                            ? "rgba(247, 244, 238, 0.2)"
                            : "var(--moss-deep, #0f5b3f)",
                          color: "#f7f4ee",
                        }}
                      >
                        This week
                      </span>
                    ) : null}
                  </span>
                  <span
                    style={{
                      fontSize: "0.86rem",
                      fontWeight: 700,
                      lineHeight: 1.2,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {item.title}
                  </span>
                  <span
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.66rem",
                      opacity: isCurrent ? 0.82 : 0.65,
                    }}
                  >
                    {item.plays} {item.plays === 1 ? "play" : "plays"}
                    {item.average !== null
                      ? ` · Avg ${item.average.toFixed(1)}/9`
                      : ""}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}

      <section className="home-sotd-box" aria-labelledby="home-sotd-heading">
        <div className="home-sotd-head">
          <h2 id="home-sotd-heading">{settings.homeSotdHeading}</h2>
          <Link href="/song-of-the-day">{settings.homeSotdLink}</Link>
        </div>
        <div className="home-sotd-body">
          <SongFeature
            song={song}
            recent={recentSongs}
            level="h3"
            recentHeading={settings.homeRecentHeading}
            recentLink={settings.homeRecentLink}
            compact
          />
        </div>
        <div
          className="home-sotd-spinning"
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.75rem",
            background: "#061a12",
            color: "#f6f4ef",
            border: "2px solid #009963",
            padding: "0.65rem 0.85rem",
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.72rem",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "#009963",
            }}
          >
            More Games
          </span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
            <Link
              href="/odd-one-out"
              style={{
                background: "#009963",
                color: "#061a12",
                fontFamily: "var(--font-mono)",
                fontSize: "0.68rem",
                fontWeight: 800,
                letterSpacing: "0.07em",
                textTransform: "uppercase",
                textDecoration: "none",
                padding: "0.28rem 0.65rem",
                whiteSpace: "nowrap",
              }}
            >
              Odd One Out →
            </Link>
            <Link
              href="/lyric-match"
              style={{
                background: "#009963",
                color: "#061a12",
                fontFamily: "var(--font-mono)",
                fontSize: "0.68rem",
                fontWeight: 800,
                letterSpacing: "0.07em",
                textTransform: "uppercase",
                textDecoration: "none",
                padding: "0.28rem 0.65rem",
                whiteSpace: "nowrap",
              }}
            >
              Lyric Match →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
