"use client";

import { useState, type ReactNode } from "react";
import type { LivePhoto } from "@/lib/artwork";

export function Sleeve({
  src,
  alt,
  caption,
  kind = "cover",
}: {
  src?: string | null;
  alt: string;
  caption?: ReactNode;
  kind?: "cover" | "photo" | "row";
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className={`sleeve is-fallback is-${kind}`} role="img" aria-label={alt}>
        <span>{alt}</span>
      </div>
    );
  }
  return (
    <figure className={`sleeve is-${kind}`}>
      <img src={src} alt={alt} onError={() => setFailed(true)} />
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

export function LiveFrame({ photo }: { photo: LivePhoto }) {
  return (
    <Sleeve
      src={photo.src}
      alt={photo.alt}
      kind="photo"
      caption={
        <>
          {photo.artist}. Photo: {photo.photographer}.{" "}
          <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer">
            {photo.license}
          </a>
          {" · "}
          <a href={photo.page} target="_blank" rel="noopener noreferrer">
            Wikimedia Commons
          </a>
        </>
      }
    />
  );
}
