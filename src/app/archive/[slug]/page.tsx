import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AuthorByline } from "@/components/AuthorByline";
import { RichText } from "@/components/RichText";
import { CommentThread } from "@/components/CommentThread";
import { AUTHOR } from "@/lib/author";
import { ARCHIVE, getArchivePost } from "@/lib/archive";
import { formatStamp } from "@/lib/format";
import { SITE_NAME, SITE_ORIGIN } from "@/lib/site";

export function generateStaticParams() {
  return ARCHIVE.map((post) => ({ slug: post.slug }));
}

export const dynamicParams = true;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getArchivePost(slug);
  if (!post) return { title: "Missing from the archive" };
  const text = post.blocks.find((block) => block.type === "p");
  const description = text && text.type === "p" ? text.text.slice(0, 180) : undefined;
  const path = `/archive/${encodeURIComponent(post.slug)}`;
  return {
    title: post.title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      url: `${SITE_ORIGIN}${path}`,
      title: post.title,
      description,
      publishedTime: post.date,
      authors: [AUTHOR],
    },
  };
}

export default async function ArchivePostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getArchivePost(slug);
  if (!post) notFound();
  const text = post.blocks.find((block) => block.type === "p");
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: text && text.type === "p" ? text.text.slice(0, 180) : undefined,
    datePublished: post.date,
    author: { "@type": "Person", name: AUTHOR, url: `${SITE_ORIGIN}/about` },
    publisher: { "@type": "Organization", name: SITE_NAME, url: `${SITE_ORIGIN}/` },
    mainEntityOfPage: `${SITE_ORIGIN}/archive/${encodeURIComponent(post.slug)}`,
  }).replace(/</g, "\\u003c");

  return (
    <article className="page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <p className="kicker">
        <Link href="/archive">Archive</Link> · {AUTHOR} · {formatStamp(post.date)} · The Shizz w/ MMbizz
      </p>
      <h1 className="page-title">{post.title}</h1>
      <AuthorByline />
      {post.categories.length > 0 ? (
        <ul className="tags">
          {post.categories.map((category) => (
            <li key={category.slug}>{category.name}</li>
          ))}
        </ul>
      ) : null}
      <div className="prose archive-prose">
        {post.blocks.map((block, index) =>
          block.type === "img" ? (
            <figure key={`${block.src}-${index}`}>
              {/* Original blog images stay on WordPress. The words are the archive. */}
              <img src={block.src} alt={block.alt || ""} />
            </figure>
          ) : (
            <p key={`${index}-${block.text.slice(0, 24)}`}>
              <RichText text={block.text} linksOnly />
            </p>
          ),
        )}
      </div>
      <p className="more-row">
        <Link href="/archive">Back to the archive</Link>
      </p>
      <CommentThread target={`archive:${post.slug}`} />
    </article>
  );
}
