import type { Metadata } from "next";
import { ArchiveList } from "@/components/ArchiveList";
import { recentSongs } from "@/lib/content";

export const metadata: Metadata = {
  title: "Song of the Day",
  description: "A daily track from Words and Guitar, with a short argument and a Spotify or Apple Music player.",
};

export const dynamic = "force-dynamic";

export default function SongPage() {
  const songs = recentSongs(8);
  return (
    <div className="page">
      <p className="kicker">One a day, on purpose</p>
      <h1 className="page-title">Song of the Day</h1>
      <p className="lede">
        Today’s pick is open. The last week is underneath it. Hit play when you want the player, so the page doesn’t
        haul eight stereos into the room at once.
      </p>
      <ArchiveList songs={songs} />
    </div>
  );
}
