import Link from "next/link";
import { tagHref } from "@/lib/tags";

export type TagItem = string | { name: string; slug?: string };

export function TagList({ tags }: { tags: TagItem[] }) {
  if (!tags.length) return null;
  return (
    <ul className="tags">
      {tags.map((item) => {
        const name = typeof item === "string" ? item : item.name;
        const slug = typeof item === "string" ? undefined : item.slug;
        const href = tagHref(name, slug);
        return (
          <li key={`${slug ?? name}`}>
            <Link href={href}>{name}</Link>
          </li>
        );
      })}
    </ul>
  );
}
