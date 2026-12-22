"use client";

import { useEffect, useState } from "react";
import type { EmbedKind, ServiceLink } from "@/lib/embeds";

const SERVICE_STORAGE_KEY = "noshuffle:service";
const SERVICE_EVENT = "noshuffle:service-change";

export function frameHeight(kind: EmbedKind, service: "spotify" | "apple", customHeight?: number) {
  if (typeof customHeight === "number" && customHeight > 0) return customHeight;
  if (kind === "track") return service === "apple" ? 175 : 152;
  return service === "apple" ? 500 : 380;
}

function readStoredService(): "spotify" | "apple" {
  try {
    return window.localStorage.getItem(SERVICE_STORAGE_KEY) === "apple" ? "apple" : "spotify";
  } catch {
    return "spotify";
  }
}

function useServicePreference() {
  const [service, setService] = useState<"spotify" | "apple">("spotify");

  useEffect(() => {
    setService(readStoredService());
    const onServiceChange = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      if (detail === "spotify" || detail === "apple") setService(detail);
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === SERVICE_STORAGE_KEY) setService(readStoredService());
    };
    window.addEventListener(SERVICE_EVENT, onServiceChange);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(SERVICE_EVENT, onServiceChange);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  function choose(next: "spotify" | "apple") {
    setService(next);
    try {
      window.localStorage.setItem(SERVICE_STORAGE_KEY, next);
    } catch {
      // ignore storage errors in private browsing
    }
    window.dispatchEvent(new CustomEvent(SERVICE_EVENT, { detail: next }));
  }

  return { service, choose };
}

export function ServiceToggle({
  title,
  spotify = null,
  apple = null,
  bandcamp = null,
}: {
  title: string;
  spotify?: ServiceLink | null;
  apple?: ServiceLink | null;
  bandcamp?: string | null;
}) {
  const { service, choose } = useServicePreference();
  const active = service === "apple" && apple ? apple : spotify ?? apple;
  const hasMultiple = Boolean(spotify && apple);

  if (!active) {
    if (!bandcamp) return null;
    return (
      <div className="service-toggle" role="group" aria-label={`Listen to ${title}`}>
        <a className="bandcamp-link" href={bandcamp} target="_blank" rel="noopener noreferrer">
          Listen on Bandcamp
        </a>
      </div>
    );
  }

  return (
    <div className="service-toggle" role="group" aria-label={`Listen to ${title}`}>
      {hasMultiple ? (
        <>
          <button type="button" aria-pressed={active === spotify} onClick={() => choose("spotify")}>
            Spotify
          </button>
          <button type="button" aria-pressed={active === apple} onClick={() => choose("apple")}>
            Apple Music
          </button>
        </>
      ) : (
        <a href={active.open} target="_blank" rel="noopener noreferrer">
          Open on {active.credit}
        </a>
      )}
      {bandcamp ? (
        <a className="bandcamp-link" href={bandcamp} target="_blank" rel="noopener noreferrer">
          Bandcamp
        </a>
      ) : null}
    </div>
  );
}

export function Player({
  title,
  kind,
  spotify = null,
  apple = null,
  bandcamp = null,
  height,
  eager = false,
  hideToggle = false,
}: {
  title: string;
  kind: EmbedKind;
  spotify?: ServiceLink | null;
  apple?: ServiceLink | null;
  bandcamp?: string | null;
  height?: number;
  eager?: boolean;
  hideToggle?: boolean;
}) {
  const { service } = useServicePreference();

  const active = service === "apple" && apple ? apple : spotify ?? apple;
  if (!active) {
    if (!bandcamp || hideToggle) return null;
    return (
      <div className="player">
        <ServiceToggle title={title} bandcamp={bandcamp} />
      </div>
    );
  }
  const activeService: "spotify" | "apple" = active === apple ? "apple" : "spotify";

  return (
    <div className="player">
      {hideToggle ? null : (
        <ServiceToggle title={title} spotify={spotify} apple={apple} bandcamp={bandcamp} />
      )}
      <div className={`bezel is-${activeService}`}>
        <span className="bezel-loading" aria-hidden="true">
          Loading {active.credit} player...
        </span>
        <iframe
          key={active.embed}
          src={active.embed}
          title={`${title} on ${active.credit}`}
          height={frameHeight(kind, activeService, height)}
          loading={eager ? "eager" : "lazy"}
          scrolling="no"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    </div>
  );
}
