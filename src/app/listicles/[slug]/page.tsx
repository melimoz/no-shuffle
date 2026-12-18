import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogArticle } from "@/components/CatalogArticle";
import { LISTICLES, pieceNeighbors } from "@/lib/catalog";
import { publishedListicles } from "@/lib/published";

export function generateStaticParams() {
  return LISTICLES.map((piece) => ({ slug: piece.slug }));
}

export const dynamic = "force-dynamic";
export const dynamicParams = true;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const piece = (await publishedListicles()).find((item) => item.slug === slug);
  return {
    title: piece?.title ?? "Missing from the list",
    description: piece?.dek,
  };
}

export default async function ListiclePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const listicles = await publishedListicles();
  const piece = listicles.find((item) => item.slug === slug);
  if (!piece) notFound();
  const { newer, older } = pieceNeighbors(listicles, slug);

  return <CatalogArticle piece={piece} crumb={{ href: "/listicles", label: "Listicles" }} newer={newer} older={older} />;
}
