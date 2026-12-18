import type { Metadata } from "next";
import { ArchiveList } from "@/components/ArchiveList";
import { recentSongs } from "@/lib/content";

export const metadata: Metadata = {
  title: "Song of the Day",
  description: "A daily track from Melissa Shain’s 2025 and 2026 lists, with the real Spotify page.",
};

export const dynamic = "force-dynamic";

export default function SongPage() {
  const songs = recentSongs(10);
  return (
    <div className="page">
      <p className="kicker">One a day, on purpose</p>
      <h1 className="page-title">Song of the Day</h1>
      <p className="lede">
        Today is a 2026 song I keep restarting. The days under it are other songs from the 2025 and 2026 lists, real
        ones, not a mood board. Open a day when you want the player. Ten embeds at once is how a laptop starts to sigh.
      </p>
      <ArchiveList songs={songs} />
    </div>
  );
}
