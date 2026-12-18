import { Fragment } from "react";
import { richParts } from "@/lib/rich-text";

export function RichText({ text }: { text: string }) {
  return richParts(text).map((part, index) =>
    part.type === "text" ? (
      <Fragment key={index}>{part.text}</Fragment>
    ) : (
      <a key={index} href={part.href} {...(part.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {part.label}
      </a>
    ),
  );
}
