import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArtistBySlug } from "@/lib/artists";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const artist = await getArtistBySlug(slug);
  if (!artist) return { title: "Artist not found" };
  return {
    title: artist.name,
    description: `All No Shuffle coverage featuring ${artist.name}.`,
    alternates: { canonical: `/artists/${artist.slug}` },
  };
}

export default async function ArtistProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const artist = await getArtistBySlug(slug);
  if (!artist) notFound();

  return (
    <div className="page">
      <p className="kicker">
        <Link href="/artists">Artists</Link>
      </p>
      <h1 className="page-title">{artist.name}</h1>
      <p className="lede">
        Featured {artist.total} {artist.total === 1 ? "time" : "times"} on No Shuffle.
      </p>

      {artist.reviews.length > 0 ? (
        <section style={{ marginTop: "2rem" }}>
          <h2 className="kicker">Articles &amp; Reviews ({artist.reviews.length})</h2>
          <ul>
            {artist.reviews.map((review) => (
              <li key={review.slug}>
                <Link href={`/reviews/${review.slug}`}>{review.title}</Link>
                {review.date ? <span> · {review.date}</span> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {artist.songs.length > 0 ? (
        <section style={{ marginTop: "2rem" }}>
          <h2 className="kicker">Songs of the Day ({artist.songs.length})</h2>
          <ul>
            {artist.songs.map((song, idx) => (
              <li key={`${song.slug}-${idx}`}>
                <Link href="/song-of-the-day">{song.title}</Link>
                {song.pinDate ? <span> · {song.pinDate}</span> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {artist.listicles.length > 0 ? (
        <section style={{ marginTop: "2rem" }}>
          <h2 className="kicker">Best Of Lists ({artist.listicles.length})</h2>
          <ul>
            {artist.listicles.map((item, idx) => (
              <li key={`${item.slug}-${item.trackTitle}-${idx}`}>
                <Link href={`/listicles/${item.slug}`}>{item.title}</Link>
                {item.trackTitle ? <span> · “{item.trackTitle}”</span> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {artist.playlists.length > 0 ? (
        <section style={{ marginTop: "2rem" }}>
          <h2 className="kicker">Playlists ({artist.playlists.length})</h2>
          <ul>
            {artist.playlists.map((item, idx) => (
              <li key={`${item.slug}-${item.trackTitle}-${idx}`}>
                <Link href={`/playlists/${item.slug}`}>{item.title}</Link>
                {item.trackTitle ? <span> · “{item.trackTitle}”</span> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
