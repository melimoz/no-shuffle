import type { Metadata } from "next";
import { AUTHOR } from "@/lib/author";
import { VideoBrowser } from "@/components/VideoBrowser";
import { FAVORITE_VIDEOS, VIDEO_PLAYLIST_URL, VIDEOS } from "@/lib/videos";

export const metadata: Metadata = {
  title: "Videos",
  description:
    "Fifteen videos from Melissa Shain’s 2026 list, plus eleven favorites: live sessions, archive-era clips, and two covers.",
};

export default function VideosPage() {
  return (
    <div className="page">
      <p className="kicker">2026 Best New Music · {AUTHOR}</p>
      <h1 className="page-title">Videos</h1>
      <p className="lede">
        Fifteen videos from the 2026 playlist, in the order I saved them, then eleven from the favorites list. Click
        one and it plays up top. I’m not loading all of them at once. The notes are mine. Did I miss yours? I probably
        did. Sorry!
      </p>
      <p className="video-out">
        <a href={VIDEO_PLAYLIST_URL} target="_blank" rel="noopener noreferrer">
          Open the full playlist on YouTube
        </a>
      </p>
      <VideoBrowser videos={VIDEOS} favorites={FAVORITE_VIDEOS} />
    </div>
  );
}
