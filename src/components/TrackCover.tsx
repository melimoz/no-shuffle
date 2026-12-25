"use client";

import { useEffect, useState } from "react";

const artCache = new Map<string, string | null>();
const inflight = new Map<string, Promise<string | null>>();

function lookupKey(title: string, artist: string) {
  return `${artist.trim().toLowerCase()}::${title.trim().toLowerCase()}`;
}

async function fetchItunesCover(title: string, artist: string): Promise<string | null> {
  const key = lookupKey(title, artist);
  if (artCache.has(key)) return artCache.get(key) ?? null;
  const existing = inflight.get(key);
  if (existing) return existing;

  const task = (async () => {
    try {
      const term = encodeURIComponent(`${title} ${artist}`.trim());
      const res = await fetch(
        `https://itunes.apple.com/search?term=${term}&entity=song&limit=1`,
      );
      if (!res.ok) {
        artCache.set(key, null);
        return null;
      }
      const data = (await res.json()) as {
        results?: { artworkUrl100?: string }[];
      };
      const raw = data.results?.[0]?.artworkUrl100 ?? null;
      const hiRes = raw ? raw.replace("100x100bb", "300x300bb") : null;
      artCache.set(key, hiRes);
      return hiRes;
    } catch {
      artCache.set(key, null);
      return null;
    } finally {
      inflight.delete(key);
    }
  })();

  inflight.set(key, task);
  return task;
}

export function TrackCover({
  title,
  artist,
  initialCover,
  size = 56,
}: {
  title: string;
  artist: string;
  initialCover?: string | null;
  size?: number;
}) {
  const key = lookupKey(title, artist);
  const [src, setSrc] = useState<string | null>(() => initialCover || artCache.get(key) || null);

  useEffect(() => {
    if (initialCover) {
      setSrc(initialCover);
      return;
    }
    const cached = artCache.get(key);
    if (cached !== undefined) {
      setSrc(cached);
      return;
    }
    let cancelled = false;
    setSrc(null);
    void fetchItunesCover(title, artist).then((found) => {
      if (!cancelled) setSrc(found);
    });
    return () => {
      cancelled = true;
    };
  }, [initialCover, key, title, artist]);

  if (!src) {
    return (
      <span
        aria-hidden="true"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          flexShrink: 0,
          display: "grid",
          placeItems: "center",
          background: "#061a12",
          color: "#009963",
          border: "1px solid #009963",
          fontFamily: "var(--font-mono)",
          fontSize: "0.7rem",
          fontWeight: 800,
        }}
      >
        ♪
      </span>
    );
  }

  return (
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        objectFit: "cover",
        flexShrink: 0,
        border: "1px solid rgba(0, 0, 0, 0.14)",
      }}
    />
  );
}
