import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AuthorByline } from "@/components/AuthorByline";
import { RichText } from "@/components/RichText";
import { CommentThread } from "@/components/CommentThread";
import { TagList } from "@/components/TagList";
import { AUTHOR } from "@/lib/author";
import { ARCHIVE, getArchivePost } from "@/lib/archive";
import { formatStamp } from "@/lib/format";
import { SITE_NAME, SITE_ORIGIN, SOCIAL_LINKS } from "@/lib/site";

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
      <TagList tags={post.categories} />

      <div className="archive-layout">
        <div className="archive-main">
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
        </div>

        <aside className="archive-sidebar" aria-label="More on No Shuffle">
          <div className="archive-side-card">
            <p className="kicker">From the Archive</p>
            <p className="archive-side-copy">
              Originally published on The Shizz w/ MMbizz. No Shuffle is {AUTHOR} doing it again with new reviews,
              daily song picks, and human-sequenced playlists.
            </p>
            <Link href="/about" className="archive-side-link">
              About No Shuffle →
            </Link>
          </div>

          <div className="archive-side-card">
            <p className="kicker">Read Next</p>
            <ul className="archive-side-list">
              <li>
                <Link href="/song-of-the-day">Song of the Day</Link>
              </li>
              <li>
                <Link href="/reviews">Latest Reviews</Link>
              </li>
              <li>
                <Link href="/listicles">Best Of Lists</Link>
              </li>
              <li>
                <Link href="/playlists">Playlists</Link>
              </li>
            </ul>
          </div>

          <div className="archive-side-card">
            <p className="kicker">Follow</p>
            <p className="archive-side-socials">
              {SOCIAL_LINKS.map((link) => (
                <span key={link.href}>
                  <a href={link.href} target="_blank" rel="noopener noreferrer">
                    {link.label}
                  </a>
                  <span aria-hidden="true"> · </span>
                </span>
              ))}
              <Link href="/rss.xml">RSS</Link>
            </p>
          </div>
        </aside>
      </div>
    </article>
  );
}
