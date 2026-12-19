import { RichText } from "./RichText";
import type { Block } from "@/lib/content";

type RenderChunk =
  | { type: "p"; text: string }
  | { type: "quote"; text: string }
  | { type: "image"; alt: string; src: string }
  | { type: "list"; items: string[] };

const BULLET_LINE = /^(?:[-•]|\*(?!\*))\s+(.+)$/;
const IMAGE_LINE = /^!\[([^\]]*)\]\(((?:https:\/\/[^)\s]+|\/api\/site-media\/post-[a-f0-9]{12}))\)$/;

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

export function ProseBlocks({ blocks }: { blocks: Block[] }) {
  const chunks = groupBlocks(blocks);
  return (
    <>
      {chunks.map((chunk, index) => {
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
        return (
          <p key={`p-${index}-${chunk.text.slice(0, 24)}`}>
            <RichText text={chunk.text} />
          </p>
        );
      })}
    </>
  );
}
