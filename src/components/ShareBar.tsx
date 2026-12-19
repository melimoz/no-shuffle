"use client";

import { useEffect, useState } from "react";

export function ShareBar({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);

  useEffect(() => {
    setCanNativeShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  const shareText = `${title} ${url}`;
  const bskyHref = `https://bsky.app/intent/compose?text=${encodeURIComponent(shareText)}`;
  const threadsHref = `https://www.threads.com/intent/post?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`;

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

  async function handleNativeShare() {
    const target = typeof window !== "undefined" ? window.location.href.split("?")[0] : url;
    try {
      await navigator.share({ title, url: target });
    } catch {
      // User dismissed share sheet
    }
  }

  return (
    <div className="side-share">
      <a className="side-share-btn" href={bskyHref} target="_blank" rel="noopener noreferrer">
        Bluesky
      </a>
      <a className="side-share-btn" href={threadsHref} target="_blank" rel="noopener noreferrer">
        Threads
      </a>
      <button type="button" className="side-share-btn" onClick={handleCopy}>
        {copied ? "Copied!" : "Copy link"}
      </button>
      {canNativeShare ? (
        <button type="button" className="side-share-btn" onClick={handleNativeShare}>
          More...
        </button>
      ) : null}
    </div>
  );
}
