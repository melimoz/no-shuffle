import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogArticle } from "@/components/CatalogArticle";
import { FollowBox } from "@/components/FollowBox";
import { coverFromUri } from "@/lib/artwork";
import { AUTHOR } from "@/lib/author";
import { PLAYLIST_PIECES, pieceNeighbors } from "@/lib/catalog";
import { enrichPlaylistRuntime, publishedPlaylist, publishedPlaylists } from "@/lib/published";
import { SITE_NAME, SITE_ORIGIN } from "@/lib/site";

export const revalidate = 3600;

export function generateStaticParams() {
  return PLAYLIST_PIECES.map((piece) => ({ slug: piece.slug }));
}

export const dynamicParams = true;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const piece = await publishedPlaylist(slug);
  if (!piece) return { title: "Missing from the drawer" };
  const cover = piece.cover || coverFromUri(piece.tracks[0]?.uri);
  return {
    title: piece.title,
    description: piece.dek,
    alternates: { canonical: piece.path },
    openGraph: {
      type: "article",
      url: `${SITE_ORIGIN}${piece.path}`,
      title: piece.title,
      description: piece.dek,
      publishedTime: piece.date,
      authors: [AUTHOR],
      images: cover ? [{ url: cover, alt: piece.title }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: piece.title,
      description: piece.dek,
      images: cover ? [cover] : undefined,
    },
  };
}

export default async function PlaylistArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const playlists = await publishedPlaylists();
  const found = playlists.find((item) => item.slug === slug);
  if (!found) notFound();
  const piece = await enrichPlaylistRuntime(found);
  const { newer, older } = pieceNeighbors(playlists, slug);
  const cover = piece.cover || coverFromUri(piece.tracks[0]?.uri);
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: piece.title,
    description: piece.dek,
    datePublished: piece.date,
    author: { "@type": "Person", name: AUTHOR, url: `${SITE_ORIGIN}/about` },
    publisher: { "@type": "Organization", name: SITE_NAME, url: `${SITE_ORIGIN}/` },
    mainEntityOfPage: `${SITE_ORIGIN}${piece.path}`,
    image: cover ? [cover] : undefined,
  }).replace(/</g, "\\u003c");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <CatalogArticle piece={piece} crumb={{ href: "/playlists", label: "Playlists" }} newer={newer} older={older} />
      <div className="page" style={{ paddingTop: 0 }}>
        <FollowBox
          kicker="Stay in the loop"
          heading="Liked this playlist?"
          blurb="I send an email when a new mix or review goes up. No schedule, no spam."
        />
      </div>
    </>
  );
}
