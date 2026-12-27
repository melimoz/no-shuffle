import type { Metadata } from "next";
import { ArtistDirectory } from "@/components/ArtistDirectory";
import { getArtistIndex } from "@/lib/artists";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Artists · Indie Music Index & Archive",
  description: "Browse every artist covered on No Shuffle. Explore album reviews, live show notes, Songs of the Day, and playlists from across the archive.",
  alternates: { canonical: "/artists" },
};

export default async function ArtistsPage() {
  const artists = await getArtistIndex();

  return (
    <div className="page">
      <p className="kicker">Index</p>
      <h1 className="page-title">Artists</h1>
      <p className="lede">
        Every artist featured across reviews, Songs of the Day, playlists, and Best Of lists ({artists.length} total).
      </p>

      {artists.length === 0 ? (
        <p className="hint">No artists indexed yet.</p>
      ) : (
        <ArtistDirectory artists={artists} />
      )}
    </div>
  );
}
