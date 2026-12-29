import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AuthorByline } from "@/components/AuthorByline";
import { RichText } from "@/components/RichText";
import { CommentThread } from "@/components/CommentThread";
import { ShareBar } from "@/components/ShareBar";
import { Sleeve } from "@/components/Sleeve";
import { TagList } from "@/components/TagList";
import { AUTHOR } from "@/lib/author";
import { ARCHIVE, getArchivePost } from "@/lib/archive";
import { formatStamp } from "@/lib/format";
import { publishedSongOnDay } from "@/lib/published";
import { SITE_NAME, SITE_ORIGIN, SOCIAL_LINKS } from "@/lib/site";

export const revalidate = 3600;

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
  const todaySong = await publishedSongOnDay();
  const text = post.blocks.find((block) => block.type === "p");
  const path = `/archive/${encodeURIComponent(post.slug)}`;
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: text && text.type === "p" ? text.text.slice(0, 180) : undefined,
    datePublished: post.date,
    author: { "@type": "Person", name: AUTHOR, url: `${SITE_ORIGIN}/about` },
    publisher: { "@type": "Organization", name: SITE_NAME, url: `${SITE_ORIGIN}/` },
    mainEntityOfPage: `${SITE_ORIGIN}${path}`,
  }).replace(/</g, "\\u003c");

  return (
    <article className="page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <p className="kicker">
        <Link href="/archive">Archive</Link> · {AUTHOR} · {formatStamp(post.date)} · The Shizz w/ MMbizz
      </p>

      <div className="article-grid">
        <div>
          <h1 className="page-title">{post.title}</h1>
          <div style={{ marginTop: "0.75rem", marginBottom: "1.5rem" }}>
            <AuthorByline />
          </div>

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

        <aside className="scrap side-card" aria-label="More on No Shuffle">
          <div>
            <p className="kicker">From the archive</p>
            <p className="archive-side-copy">
              Originally published on The Shizz w/ MMbizz. No Shuffle is {AUTHOR} doing it again with new reviews,
              daily song picks, and human-sequenced playlists.
            </p>
            <Link href="/about" className="archive-side-link">
              About No Shuffle →
            </Link>
          </div>

          {post.categories?.length ? (
            <div className="side-section">
              <p className="kicker">Tags</p>
              <TagList tags={post.categories} />
            </div>
          ) : null}

          <div className="side-section">
            <p className="kicker">Share</p>
            <ShareBar url={`${SITE_ORIGIN}${path}`} title={post.title} />
          </div>

          {todaySong ? (
            <div className="side-section">
              <p className="kicker">On rotation</p>
              <Link href="/song-of-the-day" className="side-rotation">
                <Sleeve kind="row" src={todaySong.cover} alt="" />
                <span className="side-rotation-copy">
                  <strong>{todaySong.title}</strong>
                  <span>{todaySong.artist}</span>
                </span>
              </Link>
            </div>
          ) : null}

          <div className="side-section">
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
