import type { Metadata } from "next";
import Link from "next/link";
import { ArchiveList } from "@/components/ArchiveList";
import { CommentThread } from "@/components/CommentThread";
import { PageIntro } from "@/components/PageIntro";
import { publishedAppearancesForSong, publishedRecentSongs, publishedSiteSettings, type ContentLink } from "@/lib/published";

export const metadata: Metadata = {
  title: "On Rotation · Song of the Day",
  description:
    "Daily song recommendations from No Shuffle. New releases, tracks still spinning, and back-catalog favorites with notes and listening links.",
  alternates: { canonical: "/song-of-the-day" },
  openGraph: {
    title: "On Rotation · Song of the Day",
    description:
      "Daily song recommendations from No Shuffle. New releases, tracks still spinning, and back-catalog favorites with notes and listening links.",
    url: "/song-of-the-day",
  },
};

export const dynamic = "force-dynamic";

export default async function SongPage() {
  const [settings, recentSongs] = await Promise.all([publishedSiteSettings(), publishedRecentSongs(120)]);

  // Keep only the most recent appearance of each unique song so the rotation pool doesn't repeat
  const seen = new Set<string>();
  const songs = recentSongs.filter((song) => {
    const key = song.spotifyId || `${song.artist}:${song.title}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const appearanceEntries = await Promise.all(
    songs.map(async (song) => [song.spotifyId, await publishedAppearancesForSong(song.artist, song.title)] as const),
  );
  const appearances: Record<string, ContentLink[]> = Object.fromEntries(appearanceEntries);

  return (
    <div className="page">
      <PageIntro kicker={settings.rotationKicker} title={settings.rotationTitle} lede={settings.rotationIntro} />
      <ArchiveList songs={songs} appearances={appearances} />
      <p className="sotd-nudge" style={{ marginTop: "1.75rem" }}>
        Got a track that belongs in the rotation? <Link href="/submit">Nominate a song</Link>
      </p>
      <div style={{ marginTop: "2.5rem", paddingTop: "2rem", borderTop: "1px solid var(--line)" }}>
        <CommentThread target="sotd:page" />
      </div>
    </div>
  );
}
