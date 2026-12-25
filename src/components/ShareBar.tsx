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

  const compactBtnStyle = {
    padding: "0.24rem 0.42rem",
    fontSize: "0.62rem",
    letterSpacing: "0.04em",
    lineHeight: 1.2,
    whiteSpace: "nowrap" as const,
  };

  return (
    <div
      className="side-share"
      style={{
        display: "flex",
        flexWrap: "nowrap",
        gap: "0.3rem",
      }}
    >
      <a
        className="side-share-btn"
        href={bskyHref}
        target="_blank"
        rel="noopener noreferrer"
        style={compactBtnStyle}
      >
        Bluesky
      </a>
      <a
        className="side-share-btn"
        href={threadsHref}
        target="_blank"
        rel="noopener noreferrer"
        style={compactBtnStyle}
      >
        Threads
      </a>
      <button
        type="button"
        className="side-share-btn"
        onClick={handleCopy}
        style={compactBtnStyle}
      >
        {copied ? "Copied!" : "Copy"}
      </button>
      {canNativeShare ? (
        <button
          type="button"
          className="side-share-btn"
          onClick={handleNativeShare}
          style={compactBtnStyle}
        >
          More
        </button>
      ) : null}
    </div>
  );
}
