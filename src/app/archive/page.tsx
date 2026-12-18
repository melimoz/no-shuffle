import type { Metadata } from "next";
import { ArchiveBrowser } from "@/components/ArchiveBrowser";
import { PageIntro } from "@/components/PageIntro";
import { ARCHIVE, archiveCategories, archivePlain, archiveYears } from "@/lib/archive";
import { publishedSiteSettings } from "@/lib/published";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Archive",
  description: "The original Shizz w/ MMbizz posts by Melissa Shain, November 6, 2009 through February 20, 2011, with the dates left alone.",
  alternates: { canonical: "/archive" },
};

export default async function ArchivePage() {
  const settings = await publishedSiteSettings();
  const posts = ARCHIVE.map((post) => ({
    slug: post.slug,
    title: post.title,
    date: post.date,
    categories: post.categories,
    text: archivePlain(post),
  }));

  return (
    <div className="page">
      <PageIntro kicker={settings.archiveKicker} title={settings.archiveTitle} lede={settings.archiveIntro} />
      <ArchiveBrowser posts={posts} years={archiveYears()} categories={archiveCategories()} />
    </div>
  );
}
