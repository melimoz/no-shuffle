import { AUTHOR } from "./author";
import { CATEGORY_LABEL, type Category } from "./content";
import { SITE_NAME, SITE_ORIGIN } from "./site";

export type RssItem = {
  title: string;
  href: string;
  date: string;
  summary: string;
  category: Category | "playlist";
};

function rssCategoryLabel(category: RssItem["category"]) {
  return category === "playlist" ? "Playlists" : CATEGORY_LABEL[category];
}

function xml(value: string) {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function rfc822(isoDate: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return new Date().toUTCString();
  return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 16, 0, 0)).toUTCString();
}

export function renderRss(items: RssItem[]) {
  const self = `${SITE_ORIGIN}/rss.xml`;
  const body = items
    .map((item) => {
      const link = `${SITE_ORIGIN}${item.href}`;
      const summary = item.summary.trim() || item.title;
      return `    <item>
      <title>${xml(item.title)}</title>
      <link>${xml(link)}</link>
      <guid isPermaLink="true">${xml(link)}</guid>
      <pubDate>${rfc822(item.date)}</pubDate>
      <category>${xml(rssCategoryLabel(item.category))}</category>
      <dc:creator>${xml(AUTHOR)}</dc:creator>
      <description>${xml(summary)}</description>
    </item>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${xml(SITE_NAME)}</title>
    <link>${SITE_ORIGIN}/</link>
    <description>${xml("Melissa Shain’s reviews, essays, opinions, and Best Ofs.")}</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${self}" rel="self" type="application/rss+xml"/>
${body}
  </channel>
</rss>
`;
}
