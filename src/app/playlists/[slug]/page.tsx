import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogArticle } from "@/components/CatalogArticle";
import { PLAYLIST_PIECES, getPlaylistPiece, pieceNeighbors } from "@/lib/catalog";

export function generateStaticParams() {
  return PLAYLIST_PIECES.map((piece) => ({ slug: piece.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const piece = getPlaylistPiece(slug);
  return {
    title: piece?.title ?? "Missing from the drawer",
    description: piece?.dek,
  };
}

export default async function PlaylistArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const piece = getPlaylistPiece(slug);
  if (!piece) notFound();
  const { newer, older } = pieceNeighbors(PLAYLIST_PIECES, slug);

  return <CatalogArticle piece={piece} crumb={{ href: "/playlists", label: "Playlists" }} newer={newer} older={older} />;
}
