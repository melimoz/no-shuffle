import type { Metadata } from "next";
import Link from "next/link";
import { OddOneOutGame, type OddPlaylist } from "@/components/OddOneOutGame";
import { PageIntro } from "@/components/PageIntro";
import { publishedListicles, publishedPlaylists } from "@/lib/published";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Odd One Out · Games",
  description: "Spot the track that doesn’t belong on the No Shuffle playlist.",
  alternates: { canonical: "/games/odd-one-out" },
};

export default async function OddOneOutPage() {
  const [playlists, listicles] = await Promise.all([
    publishedPlaylists(),
    publishedListicles(),
  ]);

  const pool: OddPlaylist[] = [...playlists, ...listicles]
    .filter((item) => Array.isArray(item.tracks) && item.tracks.length >= 3)
    .map((item) => ({
      id: item.id,
      title: item.title,
      path: item.path,
      tracks: item.tracks.map((t) => ({ title: t.title, artist: t.artist })),
    }));

  return (
    <div className="page">
      <p className="kicker">
        <Link href="/games">Games</Link> · Playlists
      </p>
      <PageIntro
        kicker="Spot the Intruder"
        title="Odd One Out"
        lede="Three tracks come from the same No Shuffle mix or ranking. One snuck in from somewhere else."
      />
      <OddOneOutGame playlists={pool} />
    </div>
  );
}
