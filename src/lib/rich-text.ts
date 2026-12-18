export type RichPart =
  | { type: "text"; text: string }
  | { type: "link"; label: string; href: string; external: boolean };

function decodeEntities(value: string) {
  return value
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;|&#x0*27;|&apos;/gi, "'");
}

function stripTags(value: string) {
  return value.replace(/<[^>]*>/g, "");
}

export function safeHref(raw: string): { href: string; external: boolean } | null {
  const value = decodeEntities(raw).trim();
  if (!value || /[\u0000-\u001f\s)\]<>]/.test(value)) return null;
  if (value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\")) {
    return { href: value, external: false };
  }
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (url.username || url.password) return null;
    const canonical = url.href;
    // A host with no path serializes with a trailing slash. Keep the typed form
    // so a placeholder like https://... stays put in the editor.
    const bareHost = url.pathname === "/" && !url.search && !url.hash && canonical === `${value}/`;
    return { href: bareHost ? value : canonical, external: true };
  } catch {
    return null;
  }
}

function cleanLabel(value: string) {
  return stripTags(decodeEntities(value)).replace(/\s+/g, " ").replace(/[\[\]]/g, "").trim();
}

export function richParts(text: string): RichPart[] {
  const pattern =
    /<a\b[^>]*?\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))[^>]*>([\s\S]*?)<\/a>|\[([^\]\n]{1,300})\]\(([^)\s]{1,2000})\)/gi;
  const parts: RichPart[] = [];
  let cursor = 0;
  for (const match of text.matchAll(pattern)) {
    const index = match.index ?? 0;
    if (index > cursor) parts.push({ type: "text", text: text.slice(cursor, index) });
    const hrefRaw = match[1] || match[2] || match[3] || match[6] || "";
    const labelRaw = match[4] ?? match[5] ?? "";
    const label = cleanLabel(labelRaw);
    const href = safeHref(hrefRaw);
    if (label && href) parts.push({ type: "link", label, href: href.href, external: href.external });
    else if (label) parts.push({ type: "text", text: label });
    else parts.push({ type: "text", text: match[0] });
    cursor = index + match[0].length;
  }
  if (cursor < text.length) parts.push({ type: "text", text: text.slice(cursor) });
  return parts.length ? parts : [{ type: "text", text }];
}

export type InlineNode =
  | { type: "text"; text: string }
  | { type: "strong"; text: string }
  | { type: "em"; text: string }
  | { type: "strong-em"; text: string }
  | { type: "del"; text: string };

const INLINE_PATTERN =
  /\*\*\*([^\s*](?:[^*\n]*?[^\s*])?)\*\*\*|\*\*([^\s*](?:[^*\n]*?[^\s*])?)\*\*|~~([^\s~](?:[^~\n]*?[^\s~])?)~~|\*([^\s*](?:[^*\n]*?[^\s*])?)\*/g;

export function inlineNodes(text: string): InlineNode[] {
  const nodes: InlineNode[] = [];
  let cursor = 0;
  for (const match of text.matchAll(INLINE_PATTERN)) {
    const index = match.index ?? 0;
    if (index > cursor) nodes.push({ type: "text", text: text.slice(cursor, index) });
    if (match[1]) nodes.push({ type: "strong-em", text: match[1] });
    else if (match[2]) nodes.push({ type: "strong", text: match[2] });
    else if (match[3]) nodes.push({ type: "del", text: match[3] });
    else if (match[4]) nodes.push({ type: "em", text: match[4] });
    cursor = index + match[0].length;
  }
  if (cursor < text.length) nodes.push({ type: "text", text: text.slice(cursor) });
  return nodes.length ? nodes : [{ type: "text", text }];
}

export function anchorsToMarkdown(text: string) {
  return richParts(text)
    .map((part) => (part.type === "text" ? part.text : `[${part.label}](${part.href})`))
    .join("");
}
