import type { Metadata } from "next";
import { ArchiveList } from "@/components/ArchiveList";
import { recentSongs } from "@/lib/content";

export const metadata: Metadata = {
  title: "Song of the Day",
  description: "A daily track from Melissa’s 2025 and 2026 lists, with the real Spotify page.",
};

export const dynamic = "force-dynamic";

export default function SongPage() {
  const songs = recentSongs(10);
  return (
    <div className="page">
      <p className="kicker">One a day, on purpose</p>
      <h1 className="page-title">Song of the Day</h1>
      <p className="lede">
        Today’s pick is a 2026 song from Best of 2026 So Far. The recent days under it are real tracks from the 2025
        and 2026 lists. Hit play when you want the player, so the page doesn’t haul ten stereos into the room at once.
      </p>
      <ArchiveList songs={songs} />
    </div>
  );
}
