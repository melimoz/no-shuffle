import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogArticle } from "@/components/CatalogArticle";
import { LISTICLES, getListicle, pieceNeighbors } from "@/lib/catalog";

export function generateStaticParams() {
  return LISTICLES.map((piece) => ({ slug: piece.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const piece = getListicle(slug);
  return {
    title: piece?.title ?? "Missing from the list",
    description: piece?.dek,
  };
}

export default async function ListiclePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const piece = getListicle(slug);
  if (!piece) notFound();
  const { newer, older } = pieceNeighbors(LISTICLES, slug);

  return <CatalogArticle piece={piece} crumb={{ href: "/listicles", label: "Listicles" }} newer={newer} older={older} />;
}
