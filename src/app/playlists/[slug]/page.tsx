import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogArticle } from "@/components/CatalogArticle";
import { coverFromUri } from "@/lib/artwork";
import { PLAYLIST_PIECES, getPlaylistPiece, pieceNeighbors } from "@/lib/catalog";
import { SITE_ORIGIN } from "@/lib/site";

export function generateStaticParams() {
  return PLAYLIST_PIECES.map((piece) => ({ slug: piece.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const piece = getPlaylistPiece(slug);
  if (!piece) return { title: "Missing from the drawer" };
  const cover = coverFromUri(piece.tracks[0]?.uri);
  return {
    title: piece.title,
    description: piece.dek,
    alternates: { canonical: piece.path },
    openGraph: {
      type: "article",
      url: `${SITE_ORIGIN}${piece.path}`,
      title: piece.title,
      description: piece.dek,
      images: cover ? [{ url: cover, alt: piece.title }] : undefined,
    },
  };
}

export default async function PlaylistArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const piece = getPlaylistPiece(slug);
  if (!piece) notFound();
  const { newer, older } = pieceNeighbors(PLAYLIST_PIECES, slug);

  return <CatalogArticle piece={piece} crumb={{ href: "/playlists", label: "Playlists" }} newer={newer} older={older} />;
}
