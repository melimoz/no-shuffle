import type { Metadata } from "next";
import { ArchiveBrowser } from "@/components/ArchiveBrowser";
import { AUTHOR } from "@/lib/author";
import { ARCHIVE, archiveCategories, archivePlain, archiveYears } from "@/lib/archive";

export const metadata: Metadata = {
  title: "Archive",
  description: "The original Shizz w/ MMbizz posts by Melissa Shain, November 6, 2009 through February 20, 2011, with the dates left alone.",
};

export default function ArchivePage() {
  const posts = ARCHIVE.map((post) => ({
    slug: post.slug,
    title: post.title,
    date: post.date,
    categories: post.categories,
    text: archivePlain(post),
  }));

  return (
    <div className="page">
      <p className="kicker">The Shizz w/ MMbizz · 2009–2011 · {AUTHOR}</p>
      <h1 className="page-title">Archive</h1>
      <p className="lede">
        This is the old blog, kept. Sixty-seven posts by {AUTHOR}, original dates, from November 6, 2009 through
        February 20, 2011. I was writing like a person who had just heard a song and needed someone else to hear it
        too. The slang stays. No Shuffle is the new stuff, up front. This drawer is just so I don’t pretend the early years didn’t
        happen.
      </p>
      <ArchiveBrowser posts={posts} years={archiveYears()} categories={archiveCategories()} />
    </div>
  );
}
