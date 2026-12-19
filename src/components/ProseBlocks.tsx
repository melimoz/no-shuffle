import { RichText } from "./RichText";
import type { Block } from "@/lib/content";

type RenderChunk =
  | { type: "p"; text: string }
  | { type: "quote"; text: string }
  | { type: "list"; items: string[] };

const BULLET_LINE = /^(?:[-•]|\*(?!\*))\s+(.+)$/;

function groupBlocks(blocks: Block[]): RenderChunk[] {
  const chunks: RenderChunk[] = [];
  for (const block of blocks) {
    if (block.type === "quote") {
      chunks.push(block);
      continue;
    }
    const match = BULLET_LINE.exec(block.text.trim());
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
