import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { VideoBrowser } from "@/components/VideoBrowser";
import { publishedSiteSettings, publishedVideos } from "@/lib/published";
import { VIDEO_PLAYLIST_URL } from "@/lib/videos";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Videos",
  description:
    "Fifteen videos from Melissa Shain’s 2026 list, plus eleven favorites: live sessions, archive-era clips, and two covers.",
  alternates: { canonical: "/videos" },
};

export default async function VideosPage() {
  const [settings, videos] = await Promise.all([publishedSiteSettings(), publishedVideos()]);
  const year = videos.filter((video) => video.shelf !== "favorites");
  const favorites = videos.filter((video) => video.shelf === "favorites");
  return (
    <div className="page">
      <PageIntro kicker={settings.videosKicker} title={settings.videosTitle} lede={settings.videosIntro} />
      <p className="video-out">
        <a href={VIDEO_PLAYLIST_URL} target="_blank" rel="noopener noreferrer">
          {settings.videosPlaylistLabel}
        </a>
      </p>
      <VideoBrowser
        videos={year}
        favorites={favorites}
        yearKicker={settings.videosYearKicker}
        yearTitle={settings.videosYearTitle}
        favKicker={settings.videosFavKicker}
        favTitle={settings.videosFavTitle}
        favIntro={settings.videosFavIntro}
      />
    </div>
  );
}
