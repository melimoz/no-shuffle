import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { ShuffleGridGame } from "@/components/ShuffleGridGame";
import { STARTER_BOARD } from "@/lib/shuffle-grid";

export const metadata: Metadata = {
  title: "Shuffle Grid",
  description: "A 3x3 music puzzle. Match every square using real release years, track lengths, genres, and title clues.",
  alternates: { canonical: "/shuffle-grid" },
};

export default function ShuffleGridPage() {
  return (
    <div className="page">
      <PageIntro
        kicker="Games · #1"
        title="Shuffle Grid"
        lede="Nine squares, nine guesses. Pick a song that matches both the row and column clues—every pick is checked automatically against iTunes metadata."
      />
      <ShuffleGridGame board={STARTER_BOARD} />
    </div>
  );
}
