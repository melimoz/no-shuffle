"use client";

import { useState } from "react";
import type { EmbedKind, ServiceLink } from "@/lib/embeds";

export function frameHeight(kind: EmbedKind, service: "spotify" | "apple") {
  if (kind === "track") return service === "apple" ? 175 : 152;
  return service === "apple" ? 450 : 380;
}

export function Player({
  title,
  kind,
  spotify,
  apple = null,
  eager = false,
}: {
  title: string;
  kind: EmbedKind;
  spotify: ServiceLink;
  apple?: ServiceLink | null;
  eager?: boolean;
}) {
  const [service, setService] = useState<"spotify" | "apple">("spotify");
  const active = service === "apple" && apple ? apple : spotify;

  return (
    <div className="player">
      <div className="service-toggle" role="group" aria-label={`Listen to ${title}`}>
        <button type="button" aria-pressed={active === spotify} onClick={() => setService("spotify")}>
          Spotify
        </button>
        {apple ? (
          <button type="button" aria-pressed={active === apple} onClick={() => setService("apple")}>
            Apple Music
          </button>
        ) : null}
        <a href={active.open} target="_blank" rel="noopener noreferrer">
          Open
        </a>
      </div>
      <div className="bezel">
        <iframe
          key={active.embed}
          src={active.embed}
          title={`${title} on ${active.credit}`}
          height={frameHeight(kind, service)}
          loading={eager ? "eager" : "lazy"}
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    </div>
  );
}
