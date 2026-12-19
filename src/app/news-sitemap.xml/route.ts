import { isoFromDayNumber, pacificDayNumber } from "@/lib/format";
import { publishedPosts } from "@/lib/published";
import { SITE_NAME, SITE_ORIGIN } from "@/lib/site";

export const dynamic = "force-dynamic";

function xmlEscape(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const posts = await publishedPosts();
  const today = pacificDayNumber();
  const cutoff = isoFromDayNumber(today - 2);
  const maxDate = isoFromDayNumber(today + 1);

  const recent = posts
    .filter((post) => /^\d{4}-\d{2}-\d{2}$/.test(post.date) && post.date >= cutoff && post.date <= maxDate)
    .slice(0, 1000);

  const items = recent
    .map((post) => {
      const loc = `${SITE_ORIGIN}/reviews/${post.slug}`;
      return [
        "  <url>",
        `    <loc>${xmlEscape(loc)}</loc>`,
        "    <news:news>",
        "      <news:publication>",
        `        <news:name>${xmlEscape(SITE_NAME)}</news:name>`,
        "        <news:language>en</news:language>",
        "      </news:publication>",
        `      <news:publication_date>${post.date}</news:publication_date>`,
        `      <news:title>${xmlEscape(post.title)}</news:title>`,
        "    </news:news>",
        "  </url>",
      ].join("\n");
    })
    .join("\n");

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">',
    items,
    "</urlset>",
    "",
  ]
    .filter(Boolean)
    .join("\n");

  return new Response(xml, {
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": "public, max-age=300",
    },
  });
}
