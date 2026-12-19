"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

export function ScrollRail({
  intro,
  actions,
  children,
  label,
}: {
  intro: ReactNode;
  actions: ReactNode;
  children: ReactNode;
  label: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [scrollable, setScrollable] = useState(false);

  const measure = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const overflow = el.scrollWidth - el.clientWidth > 2;
    setScrollable(overflow);
    setCanPrev(el.scrollLeft > 2);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
  }, []);

  useEffect(() => {
    measure();
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      el.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  function step(direction: 1 | -1) {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>(":scope > *");
    const gap = parseFloat(getComputedStyle(el).columnGap || "0") || 0;
    const width = card ? card.getBoundingClientRect().width + gap : el.clientWidth;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * width, behavior: reduce ? "auto" : "smooth" });
  }

  return (
    <>
      <div className="home-playlists-head">
        <div>{intro}</div>
        <div className="rail-actions">
          {scrollable ? (
            <div className="rail-arrows" role="group" aria-label={`Scroll ${label}`}>
              <button type="button" onClick={() => step(-1)} disabled={!canPrev} aria-label={`Previous ${label}`}>
                ←
              </button>
              <button type="button" onClick={() => step(1)} disabled={!canNext} aria-label={`Next ${label}`}>
                →
              </button>
            </div>
          ) : null}
          {actions}
        </div>
      </div>
      <div className="home-playlists-grid" ref={trackRef} tabIndex={0} aria-label={label}>
        {children}
      </div>
    </>
  );
}
