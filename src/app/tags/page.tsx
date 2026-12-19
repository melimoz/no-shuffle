import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";
import { allTags } from "@/lib/tag-index";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tags",
  description: "Browse every tag across No Shuffle reviews, live show notes, songs of the day, and the archive.",
  alternates: { canonical: "/tags" },
};

export default async function TagsIndexPage() {
  const tags = await allTags();

  return (
    <div className="page">
      <PageIntro
        kicker="Index"
        title="Tags"
        lede={`${tags.length} tags across reviews, live shows, songs of the day, and the original archive.`}
      />
      <ul className="tags tag-directory">
        {tags.map((item) => (
          <li key={item.slug}>
            <Link href={`/tags/${encodeURIComponent(item.slug)}`}>
              <span>{item.label}</span>
              <span className="tag-count">{item.count}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
