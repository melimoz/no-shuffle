/**
 * Normalizes any article tag or archive category name into a clean URL slug.
 */
export function tagSlug(label: string): string {
  return label
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/@/g, " at ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function tagHref(label: string, explicitSlug?: string): string {
  const slug = explicitSlug ? tagSlug(explicitSlug) : tagSlug(label);
  return `/tags/${encodeURIComponent(slug || label.trim().toLowerCase())}`;
}
