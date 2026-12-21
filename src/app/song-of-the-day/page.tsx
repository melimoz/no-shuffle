import type { Metadata } from "next";
import Link from "next/link";
import { ArchiveList } from "@/components/ArchiveList";
import { CommentThread } from "@/components/CommentThread";
import { PageIntro } from "@/components/PageIntro";
import { publishedRecentSongs, publishedSiteSettings } from "@/lib/published";

export const metadata: Metadata = {
  title: "Song of the Day",
  description: "A daily track from Melissa Shain’s 2025 and 2026 lists, with the real Spotify page.",
  alternates: { canonical: "/song-of-the-day" },
};

export const dynamic = "force-dynamic";

export default async function SongPage() {
  const [settings, songs] = await Promise.all([publishedSiteSettings(), publishedRecentSongs(10)]);
  return (
    <div className="page">
      <PageIntro kicker={settings.rotationKicker} title={settings.rotationTitle} lede={settings.rotationIntro} />
      <ArchiveList songs={songs} />
      <p className="sotd-nudge" style={{ marginTop: "1.75rem" }}>
        Got a track that belongs in the rotation? <Link href="/submit">Nominate a song</Link>
      </p>
      <div style={{ marginTop: "2.5rem", paddingTop: "2rem", borderTop: "1px solid var(--line)" }}>
        <CommentThread target="sotd:page" />
      </div>
    </div>
  );
}
