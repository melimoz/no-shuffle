"use client";

import { useState } from "react";

export function CopyLinkButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const target = typeof window !== "undefined" ? window.location.href.split("?")[0] : url;
    try {
      await navigator.clipboard.writeText(target);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button type="button" className="side-copy-btn" onClick={handleCopy}>
      {copied ? "Link copied" : "Copy link"}
    </button>
  );
}
