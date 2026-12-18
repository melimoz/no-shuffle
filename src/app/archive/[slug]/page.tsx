import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AuthorByline } from "@/components/AuthorByline";
import { RichText } from "@/components/RichText";
import { CommentThread } from "@/components/CommentThread";
import { AUTHOR } from "@/lib/author";
import { ARCHIVE, getArchivePost } from "@/lib/archive";
import { formatStamp } from "@/lib/format";

export function generateStaticParams() {
  return ARCHIVE.map((post) => ({ slug: post.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getArchivePost(slug);
  const text = post?.blocks.find((block) => block.type === "p");
  return {
    title: post?.title ?? "Missing from the archive",
    description: text && text.type === "p" ? text.text.slice(0, 180) : undefined,
  };
}

export default async function ArchivePostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getArchivePost(slug);
  if (!post) notFound();

  return (
    <article className="page">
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
              <RichText text={block.text} />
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
