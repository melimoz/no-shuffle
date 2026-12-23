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
  const [range, setRange] = useState<{ start: number; end: number; total: number } | null>(null);

  const measure = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const overflow = el.scrollWidth - el.clientWidth > 2;
    setScrollable(overflow);
    setCanPrev(el.scrollLeft > 2);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);

    const items = Array.from(el.children) as HTMLElement[];
    const total = items.length;
    if (total === 0) {
      setRange(null);
      return;
    }

    const gap = parseFloat(getComputedStyle(el).columnGap || "0") || 0;
    const cardWidth = items[0].getBoundingClientRect().width;
    const stepSize = cardWidth + gap;
    if (stepSize <= 0) return;

    const visibleCount = Math.max(1, Math.round((el.clientWidth + gap) / stepSize));
    const startIndex = Math.round(el.scrollLeft / stepSize);
    const start = Math.min(total, Math.max(1, startIndex + 1));
    const end = Math.min(total, start + visibleCount - 1);
    setRange({ start, end, total });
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
          {scrollable && range ? (
            <span
              className="rail-count"
              aria-live="polite"
              style={{
                fontFamily: "var(--mono)",
                fontSize: "0.7rem",
                letterSpacing: "0.06em",
                color: "rgba(247, 244, 238, 0.72)",
                whiteSpace: "nowrap",
              }}
            >
              {range.start === range.end ? range.start : `${range.start}–${range.end}`} / {range.total}
            </span>
          ) : null}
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
