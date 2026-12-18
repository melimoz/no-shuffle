import { Fragment } from "react";
import { inlineNodes, richParts } from "@/lib/rich-text";

function renderInline(text: string, prefix: string) {
  return inlineNodes(text).map((node, index) => {
    const key = `${prefix}-${index}`;
    if (node.type === "strong-em") {
      return (
        <strong key={key}>
          <em>{node.text}</em>
        </strong>
      );
    }
    if (node.type === "strong") return <strong key={key}>{node.text}</strong>;
    if (node.type === "em") return <em key={key}>{node.text}</em>;
    if (node.type === "del") return <del key={key}>{node.text}</del>;
    return <Fragment key={key}>{node.text}</Fragment>;
  });
}

export function RichText({ text, linksOnly = false }: { text: string; linksOnly?: boolean }) {
  return richParts(text).map((part, index) =>
    part.type === "text" ? (
      <Fragment key={index}>{linksOnly ? part.text : renderInline(part.text, `t${index}`)}</Fragment>
    ) : (
      <a key={index} href={part.href} {...(part.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {linksOnly ? part.label : renderInline(part.label, `l${index}`)}
      </a>
    ),
  );
}
