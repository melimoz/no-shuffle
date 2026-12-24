import Link from "next/link";
import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { ShuffleGridGame } from "@/components/ShuffleGridGame";
import { getActiveShuffleGrid, listShuffleGrids } from "@/lib/shuffle-grid-db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shuffle Grid",
  description: "A 3x3 music puzzle. Match every square using real release years, track lengths, genres, and title clues.",
  alternates: { canonical: "/shuffle-grid" },
};

export default async function ShuffleGridPage({
  searchParams,
}: {
  searchParams: Promise<{ board?: string }>;
}) {
  const params = await searchParams;
  const allBoards = await listShuffleGrids().catch(() => []);
  const requestedId = typeof params.board === "string" ? params.board.trim() : "";
  const matched = requestedId ? allBoards.find((b) => b.id === requestedId) : null;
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

  return (
    <div className="page">
      <PageIntro
        kicker={`Games · #${board.number} · By Melissa Shain`}
        title={board.title}
        lede="Nine squares, nine guesses. Pick a song that matches both the row and column clues. Every pick is checked automatically against iTunes metadata."
      />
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
                    background: isCurrent ? "var(--moss-deep, #0f5b3f)" : "#f7f4ee",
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
                    {item.average !== null ? ` · Avg ${item.average.toFixed(1)}/9` : ""}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}
    </div>
  );
}
