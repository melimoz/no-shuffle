import { RichText } from "./RichText";
import type { Block } from "@/lib/content";

type RenderChunk =
  | { type: "p"; text: string }
  | { type: "quote"; text: string }
  | { type: "source-quote"; text: string; cite?: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "image"; alt: string; src: string }
  | { type: "youtube"; id: string }
  | { type: "list"; items: string[] };

const BULLET_LINE = /^(?:[-•]|\*(?!\*))\s+(.+)$/;
const IMAGE_LINE = /^!\[([^\]]*)\]\(((?:https:\/\/[^)\s]+|\/api\/site-media\/post-[a-f0-9]{12}))\)$/;
const YOUTUBE_LINE = /^\{\{youtube:([A-Za-z0-9_-]{11})\}\}$/;
const H2_LINE = /^##\s+(.+)$/;
const H3_LINE = /^###\s+(.+)$/;
const SOURCE_QUOTE_LINE = /^>>\s+(.+)$/;
const QUOTE_LINE = /^>\s+(.+)$/;

function parseSourceQuote(raw: string): { text: string; cite?: string } {
  const pipeIndex = raw.lastIndexOf("|");
  if (pipeIndex === -1) return { text: raw.trim() };
  const text = raw.slice(0, pipeIndex).trim();
  const cite = raw.slice(pipeIndex + 1).trim();
  return cite ? { text, cite } : { text: raw.trim() };
}

function groupBlocks(blocks: Block[]): RenderChunk[] {
  const chunks: RenderChunk[] = [];
  for (const block of blocks) {
    if (block.type === "quote") {
      chunks.push(block);
      continue;
    }
    const trimmed = block.text.trim();
    const imgMatch = IMAGE_LINE.exec(trimmed);
    if (imgMatch) {
      chunks.push({ type: "image", alt: imgMatch[1].trim(), src: imgMatch[2] });
      continue;
    }
    const ytMatch = YOUTUBE_LINE.exec(trimmed);
    if (ytMatch) {
      chunks.push({ type: "youtube", id: ytMatch[1] });
      continue;
    }
    const h3Match = H3_LINE.exec(trimmed);
    if (h3Match) {
      chunks.push({ type: "h3", text: h3Match[1].trim() });
      continue;
    }
    const h2Match = H2_LINE.exec(trimmed);
    if (h2Match) {
      chunks.push({ type: "h2", text: h2Match[1].trim() });
      continue;
    }
    const sourceQuoteMatch = SOURCE_QUOTE_LINE.exec(trimmed);
    if (sourceQuoteMatch) {
      const { text, cite } = parseSourceQuote(sourceQuoteMatch[1]);
      chunks.push({ type: "source-quote", text, cite });
      continue;
    }
    const quoteMatch = QUOTE_LINE.exec(trimmed);
    if (quoteMatch) {
      chunks.push({ type: "quote", text: quoteMatch[1].trim() });
      continue;
    }
    const match = BULLET_LINE.exec(trimmed);
    if (match) {
      const item = match[1].trim();
      const prev = chunks[chunks.length - 1];
      if (prev && prev.type === "list") prev.items.push(item);
      else chunks.push({ type: "list", items: [item] });
    } else {
      chunks.push(block);
    }
  }
  return chunks;
}

export function ProseBlocks({ blocks, dropCap = false }: { blocks: Block[]; dropCap?: boolean }) {
  const chunks = groupBlocks(blocks);
  let usedDropCap = false;
  return (
    <>
      {chunks.map((chunk, index) => {
        if (chunk.type === "h2") {
          return (
            <h2 key={`h2-${index}-${chunk.text.slice(0, 20)}`} className="prose-h2">
              <RichText text={chunk.text} />
            </h2>
          );
        }
        if (chunk.type === "h3") {
          return (
            <h3
              key={`h3-${index}-${chunk.text.slice(0, 20)}`}
              className="prose-h3"
              style={{
                fontFamily: "var(--serif, inherit)",
                fontSize: "1.22rem",
                fontWeight: 700,
                lineHeight: 1.25,
                letterSpacing: "-0.01em",
                textTransform: "none",
                color: "var(--ink)",
                margin: "1.5rem 0 0.45rem",
              }}
            >
              <RichText text={chunk.text} />
            </h3>
          );
        }
        if (chunk.type === "source-quote") {
          return (
            <blockquote key={`sq-${index}-${chunk.text.slice(0, 24)}`} className="source-quote">
              <p>
                <RichText text={chunk.text} />
              </p>
              {chunk.cite ? <cite className="source-quote-cite">{chunk.cite}</cite> : null}
            </blockquote>
          );
        }
        if (chunk.type === "quote") {
          return (
            <blockquote key={`q-${index}-${chunk.text.slice(0, 24)}`} className="pull">
              <RichText text={chunk.text} />
            </blockquote>
          );
        }
        if (chunk.type === "image") {
          return (
            <figure key={`img-${index}-${chunk.src.slice(-16)}`} className="prose-figure">
              <img src={chunk.src} alt={chunk.alt} loading="lazy" />
              {chunk.alt ? <figcaption className="prose-caption">{chunk.alt}</figcaption> : null}
            </figure>
          );
        }
        if (chunk.type === "youtube") {
          return (
            <div key={`yt-${index}-${chunk.id}`} className="prose-video">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${chunk.id}`}
                title="Embedded video"
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          );
        }
        if (chunk.type === "list") {
          return (
            <ul key={`l-${index}-${chunk.items[0]?.slice(0, 20) ?? ""}`} className="prose-list">
              {chunk.items.map((item, itemIndex) => (
                <li key={`${itemIndex}-${item.slice(0, 24)}`}>
                  <RichText text={item} />
                </li>
              ))}
            </ul>
          );
        }
        const applyDropCap = dropCap && !usedDropCap;
        if (applyDropCap) usedDropCap = true;
        return (
          <p
            key={`p-${index}-${chunk.text.slice(0, 24)}`}
            className={applyDropCap ? "has-drop-cap" : undefined}
          >
            <RichText text={chunk.text} />
          </p>
        );
      })}
    </>
  );
}
