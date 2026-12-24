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

  return (
    <div className="page">
      <PageIntro
        kicker={`Games · #${board.number} · By Melissa Shain`}
        title={board.title}
        lede="Nine squares, nine guesses. Pick a song that matches both the row and column clues. Every pick is checked automatically against iTunes metadata."
      />
      <ShuffleGridGame board={board} />

      {allBoards.length > 1 ? (
        <div
          style={{
            maxWidth: "760px",
            margin: "1.25rem auto 0",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: "0.5rem",
            fontFamily: "var(--font-mono)",
            fontSize: "0.72rem",
          }}
        >
          <span style={{ textTransform: "uppercase", letterSpacing: "0.06em", opacity: 0.65, marginRight: "0.25rem" }}>
            Past grids:
          </span>
          {allBoards.map((item) => {
            const isCurrent = item.id === board.id;
            return (
              <Link
                key={item.id}
                href={`/shuffle-grid?board=${encodeURIComponent(item.id)}`}
                style={{
                  padding: "0.25rem 0.6rem",
                  border: isCurrent ? "1.5px solid var(--moss-deep, #0f5b3f)" : "1px solid var(--line)",
                  background: isCurrent ? "var(--moss-deep, #0f5b3f)" : "#fff",
                  color: isCurrent ? "#f7f4ee" : "inherit",
                  textDecoration: "none",
                  fontWeight: isCurrent ? 700 : 400,
                }}
              >
                #{item.number}
              </Link>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
