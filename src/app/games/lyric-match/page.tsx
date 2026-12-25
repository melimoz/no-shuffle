import type { Metadata } from "next";
import Link from "next/link";
import { LyricMatchGame, type LyricDecoy } from "@/components/LyricMatchGame";
import { PageIntro } from "@/components/PageIntro";
import { listLyrics } from "@/lib/lyrics";
import { publishedPlaylists } from "@/lib/published";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Lyric Match · Games",
  description: "Guess which song each line from the No Shuffle Lyric Bank belongs to.",
  alternates: { canonical: "/games/lyric-match" },
};

export default async function LyricMatchPage() {
  const [lyrics, playlists] = await Promise.all([
    listLyrics(),
    publishedPlaylists(),
  ]);

  const decoys: LyricDecoy[] = playlists.flatMap((playlist) =>
    playlist.tracks.map((t) => ({ artist: t.artist, song: t.title })),
  );

  return (
    <div className="page">
      <p className="kicker">
        <Link href="/games">Games</Link> · Lyric Bank
      </p>
      <PageIntro
        kicker="Guess the Track"
        title="Lyric Match"
        lede="A favorite line from the No Shuffle Lyric Bank and four tracks. Pick the one it belongs to."
      />
      <LyricMatchGame lyrics={lyrics} decoys={decoys} />
    </div>
  );
}
