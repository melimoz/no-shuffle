import posts from "@/data/archive.json";

export type ArchiveBlock = { type: "p"; text: string } | { type: "img"; src: string; alt: string };

export type ArchiveCategory = { name: string; slug: string };

export type ArchivePost = {
  slug: string;
  title: string;
  date: string;
  categories: ArchiveCategory[];
  blocks: ArchiveBlock[];
};

export const ARCHIVE = posts as ArchivePost[];

export function getArchivePost(slug: string) {
  let decoded = slug;
  try {
    decoded = decodeURIComponent(slug);
  } catch {
    decoded = slug;
  }
  return ARCHIVE.find((post) => post.slug === slug || post.slug === decoded) ?? null;
}

export function archiveYears() {
  return [...new Set(ARCHIVE.map((post) => post.date.slice(0, 4)))].sort((a, b) => Number(b) - Number(a));
}

export function archiveCategories() {
  const map = new Map<string, string>();
  for (const post of ARCHIVE) {
    for (const category of post.categories) map.set(category.slug, category.name);
  }
  return [...map.entries()]
    .map(([slug, name]) => ({ slug, name }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function archivePlain(post: ArchivePost) {
  return post.blocks
    .filter((block): block is { type: "p"; text: string } => block.type === "p")
    .map((block) => block.text)
    .join(" ");
}
