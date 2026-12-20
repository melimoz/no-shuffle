import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { SearchClient } from "@/components/SearchClient";
import { searchSite } from "@/lib/search";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}): Promise<Metadata> {
  const { q } = await searchParams;
  const query = (q ?? "").trim();
  return {
    title: query ? `Search: ${query}` : "Search",
    description: "Search No Shuffle reviews, essays, playlists, Best Of lists, Song of the Day, videos, and the 2009-2012 archive.",
    robots: { index: false, follow: true },
  };
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();
  const hits = query ? await searchSite(query) : [];

  return (
    <div className="page">
      <PageIntro
        kicker="Find it in the zine"
        title="Search"
        lede="Reviews, essays, playlists, Best Of rankings, daily picks, videos, and the 2009-2012 archive."
      />
      <SearchClient initialQuery={query} hits={hits} />
    </div>
  );
}
