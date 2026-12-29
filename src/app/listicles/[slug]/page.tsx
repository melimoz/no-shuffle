import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CatalogArticle } from "@/components/CatalogArticle";
import { FollowBox } from "@/components/FollowBox";
import { coverFromUri } from "@/lib/artwork";
import { AUTHOR } from "@/lib/author";
import { LISTICLES, pieceNeighbors } from "@/lib/catalog";
import { publishedListicles } from "@/lib/published";
import { SITE_NAME, SITE_ORIGIN } from "@/lib/site";

export const revalidate = 3600;

export function generateStaticParams() {
  return LISTICLES.map((piece) => ({ slug: piece.slug }));
}

export const dynamicParams = true;

function extractYear(value: string | undefined | null): number | null {
  if (!value) return null;
  const match = String(value).match(/\b(19|20)\d{2}\b/);
  return match ? Number(match[0]) : null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const piece = (await publishedListicles()).find((item) => item.slug === slug);
  if (!piece) return { title: "Missing from the list" };
  const cover = piece.cover ?? coverFromUri(piece.tracks[0]?.uri);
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

export default async function ListiclePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const listicles = await publishedListicles();
  const piece = listicles.find((item) => item.slug === slug);
  if (!piece) notFound();
  const { newer, older } = pieceNeighbors(listicles, slug);
  const cover = piece.cover ?? coverFromUri(piece.tracks[0]?.uri);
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
      {listicles.length > 1 ? (
        <div className="page" style={{ paddingBottom: 0 }}>
          <nav
            aria-label="Browse Best Of year lists"
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "0.35rem",
              margin: "0 0 1rem",
              padding: "0.65rem 0.85rem",
              border: "1px solid var(--line)",
              background: "rgba(6, 26, 18, 0.03)",
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.66rem",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                opacity: 0.7,
                marginRight: "0.25rem",
              }}
            >
              Jump to year:
            </span>
            {listicles.map((item) => {
              const year = extractYear(item.stamp) ?? extractYear(item.title);
              const label = year ? String(year) : item.stamp || item.title;
              const isCurrent = item.slug === slug;
              const isOrigin = year === 2009;
              return (
                <Link
                  key={item.slug}
                  href={item.path}
                  aria-current={isCurrent ? "page" : undefined}
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.7rem",
                    letterSpacing: "0.05em",
                    textDecoration: "none",
                    padding: "0.22rem 0.5rem",
                    border: isCurrent
                      ? "1px solid var(--moss-deep, #0f5b3f)"
                      : isOrigin
                        ? "1px solid #009963"
                        : "1px solid var(--line)",
                    background: isCurrent ? "var(--moss-deep, #0f5b3f)" : "transparent",
                    color: isCurrent
                      ? "#f6f4ef"
                      : isOrigin
                        ? "var(--moss-deep, #0f5b3f)"
                        : "inherit",
                    fontWeight: isCurrent || isOrigin ? 700 : 500,
                  }}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>
      ) : null}
      <CatalogArticle piece={piece} crumb={{ href: "/listicles", label: "Best Of" }} newer={newer} older={older} />
      <div className="page" style={{ paddingTop: 0 }}>
        <FollowBox
          kicker="Stay in the loop"
          heading="Want more lists like this?"
          blurb="I send an email when a new one goes up. No schedule, no spam."
        />
      </div>
    </>
  );
}
