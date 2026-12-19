import type { Metadata } from "next";
import { ArchiveShell } from "@/components/ArchiveShell";
import type { MonthlyMix } from "@/components/MonthlyMixes";
import { PageIntro } from "@/components/PageIntro";
import monthlyMixesData from "@/data/monthly-mixes.json";
import { ARCHIVE, archiveCategories, archivePlain, archiveYears } from "@/lib/archive";
import { publishedSiteSettings } from "@/lib/published";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Archive",
  description: "The original Shizz w/ MMbizz posts (2009-2011) and monthly Spotify mixes (2006-2012) by Melissa Shain.",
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
  const mixes = monthlyMixesData as MonthlyMix[];

  return (
    <div className="page">
      <PageIntro kicker={settings.archiveKicker} title={settings.archiveTitle} lede={settings.archiveIntro} />
      <ArchiveShell posts={posts} years={archiveYears()} categories={archiveCategories()} mixes={mixes} />
    </div>
  );
}
