import type { Metadata } from "next";
import { AUTHOR } from "@/lib/author";
import { VideoBrowser } from "@/components/VideoBrowser";
import { VIDEO_PLAYLIST_URL, VIDEOS } from "@/lib/videos";

export const metadata: Metadata = {
  title: "Videos",
  description:
    "Fifteen official videos from Melissa Shain’s 2026 Best New Music playlist, played one at a time.",
};

export default function VideosPage() {
  return (
    <div className="page">
      <p className="kicker">2026 Best New Music · {AUTHOR}</p>
      <h1 className="page-title">Videos</h1>
      <p className="lede">
        Fifteen videos from the playlist I actually keep open, in the order I saved them. Click one and it plays up
        top. I’m not loading fifteen YouTubes at once. That’s how a laptop starts sighing. The notes are mine. Did I
        miss yours? I probably did. Sorry!
      </p>
      <p className="video-out">
        <a href={VIDEO_PLAYLIST_URL} target="_blank" rel="noopener noreferrer">
          Open the full playlist on YouTube
        </a>
      </p>
      <VideoBrowser videos={VIDEOS} />
    </div>
  );
}
