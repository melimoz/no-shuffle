"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { TrackCover } from "@/components/TrackCover";

export type TimelineTrack = {
  id: string;
  title: string;
  artist: string;
  year: number;
  cover?: string | null;
  sourceLabel: string;
  sourcePath: string;
};

type PlacedTrack = TimelineTrack & {
  status: "anchor" | "correct" | "wrong";
};

const BEST_STREAK_STORAGE_KEY = "noshuffle_timeline_best_streak";

function shuffle<T>(list: T[]) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function isPlacementValid(timeline: PlacedTrack[], insertIndex: number, year: number) {
  const before = insertIndex > 0 ? timeline[insertIndex - 1] : null;
  const after = insertIndex < timeline.length ? timeline[insertIndex] : null;
  if (before && year < before.year) return false;
  if (after && year > after.year) return false;
  return true;
}

function findCorrectIndex(timeline: PlacedTrack[], year: number) {
  const idx = timeline.findIndex((item) => year < item.year);
  return idx === -1 ? timeline.length : idx;
}

export function TimelineGame({ tracks }: { tracks: TimelineTrack[] }) {
  const [deck, setDeck] = useState<TimelineTrack[]>([]);
  const [timeline, setTimeline] = useState<PlacedTrack[]>([]);
  const [current, setCurrent] = useState<TimelineTrack | null>(null);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [lastFeedback, setLastFeedback] = useState<{
    correct: boolean;
    track: TimelineTrack;
  } | null>(null);

  const startNewRun = useCallback(() => {
    const shuffled = shuffle(tracks);
    if (shuffled.length < 2) {
      setDeck([]);
      setTimeline([]);
      setCurrent(null);
      setGameOver(false);
      setLastFeedback(null);
      setStreak(0);
      return;
    }
    const [anchor, next, ...rest] = shuffled;
    setTimeline([{ ...anchor, status: "anchor" }]);
    setCurrent(next);
    setDeck(rest);
    setStreak(0);
    setGameOver(false);
    setLastFeedback(null);
  }, [tracks]);

  useEffect(() => {
    startNewRun();
  }, [startNewRun]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(BEST_STREAK_STORAGE_KEY);
      if (saved) {
        const parsed = Number.parseInt(saved, 10);
        if (Number.isFinite(parsed) && parsed > 0) {
          setBestStreak(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  if (tracks.length < 2) {
    return (
      <div className="scrap">
        <p className="lede">Need at least two tracks with valid release years to play Timeline.</p>
      </div>
    );
  }

  function placeAt(insertIndex: number) {
    if (!current || gameOver) return;

    const valid = isPlacementValid(timeline, insertIndex, current.year);
    const placed: PlacedTrack = {
      ...current,
      status: valid ? "correct" : "wrong",
    };

    const nextTimeline = [...timeline];
    if (valid) {
      nextTimeline.splice(insertIndex, 0, placed);
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setBestStreak((prevBest) => {
        if (nextStreak > prevBest) {
          try {
            window.localStorage.setItem(BEST_STREAK_STORAGE_KEY, String(nextStreak));
          } catch {
            // Ignore storage errors
          }
          return nextStreak;
        }
        return prevBest;
      });
      setTimeline(nextTimeline);
      setLastFeedback({ correct: true, track: current });

      const [nextCard, ...restDeck] = deck;
      if (nextCard) {
        setCurrent(nextCard);
        setDeck(restDeck);
      } else {
        setCurrent(null);
        setDeck([]);
        setGameOver(true);
      }
    } else {
      const rightIndex = findCorrectIndex(timeline, current.year);
      nextTimeline.splice(rightIndex, 0, placed);
      setTimeline(nextTimeline);
      setLastFeedback({ correct: false, track: current });
      setCurrent(null);
      setGameOver(true);
    }
  }

  function slotLabel(index: number) {
    if (timeline.length === 0) return "Place here";
    if (index === 0) return `Before ${timeline[0].year}`;
    if (index === timeline.length) return `After ${timeline[timeline.length - 1].year}`;
    const prev = timeline[index - 1].year;
    const next = timeline[index].year;
    if (prev === next) return `Also ${prev}`;
    return `Between ${prev} and ${next}`;
  }

  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.75rem",
          background: "#061a12",
          color: "#f6f4ef",
          border: "2px solid #009963",
          padding: "0.75rem 1rem",
        }}
      >
        <p className="kicker" style={{ margin: 0, color: "#009963" }}>
          Place each track in chronological order
        </p>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "1rem",
            fontFamily: "var(--mono)",
            fontSize: "0.74rem",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          <span>Streak: {streak}</span>
          <span style={{ color: "#009963" }}>Best: {bestStreak}</span>
          <span>Cards: {timeline.length}</span>
        </div>
      </div>

      {current && !gameOver ? (
        <div
          className="scrap"
          style={{
            border: "2px solid #061a12",
            background: "#f6f4ef",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.9rem", minWidth: 0 }}>
            <TrackCover
              title={current.title}
              artist={current.artist}
              initialCover={current.cover}
              size={64}
            />
            <div style={{ display: "grid", gap: "0.2rem", minWidth: 0 }}>
              <span
                style={{
                  fontFamily: "var(--mono)",
                  fontSize: "0.68rem",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "#009963",
                  fontWeight: 700,
                }}
              >
                Up next · Year hidden
              </span>
              <strong style={{ fontSize: "1.12rem", lineHeight: 1.2 }}>{current.title}</strong>
              <span
                style={{
                  fontFamily: "var(--mono)",
                  fontSize: "0.75rem",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  opacity: 0.78,
                }}
              >
                {current.artist}
              </span>
            </div>
          </div>
          <span
            style={{
              fontFamily: "var(--mono)",
              fontSize: "0.7rem",
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              opacity: 0.7,
            }}
          >
            Tap a slot below
          </span>
        </div>
      ) : null}

      {lastFeedback ? (
        <div
          className="scrap"
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.85rem",
            border: lastFeedback.correct ? "2px solid #009963" : "2px solid #b42318",
            background: lastFeedback.correct ? "rgba(0, 153, 99, 0.06)" : "#f8ecec",
          }}
        >
          <div>
            <p className="kicker" style={{ margin: "0 0 0.2rem" }}>
              {lastFeedback.correct
                ? "Locked in"
                : gameOver && deck.length === 0
                  ? "Cleared the deck"
                  : "Out of order"}
            </p>
            <p style={{ margin: 0 }}>
              <strong>{lastFeedback.track.artist}</strong> - “{lastFeedback.track.title}” came out in{" "}
              <strong>{lastFeedback.track.year}</strong> (from{" "}
              <Link href={lastFeedback.track.sourcePath}>{lastFeedback.track.sourceLabel}</Link>).
            </p>
          </div>
          {gameOver ? (
            <button type="button" className="solid" onClick={startNewRun}>
              Play again →
            </button>
          ) : null}
        </div>
      ) : null}

      <div style={{ display: "grid", gap: "0.4rem" }}>
        {Array.from({ length: timeline.length + 1 }).map((_, index) => {
          const item = index < timeline.length ? timeline[index] : null;
          return (
            <div key={`slot-wrap-${index}`} style={{ display: "grid", gap: "0.4rem" }}>
              {!gameOver && current ? (
                <button
                  type="button"
                  onClick={() => placeAt(index)}
                  style={{
                    width: "100%",
                    padding: "0.48rem 0.75rem",
                    background: "transparent",
                    border: "1px dashed #009963",
                    color: "var(--moss-deep, #0f5b3f)",
                    fontFamily: "var(--mono)",
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    cursor: "pointer",
                  }}
                >
                  + Place here ({slotLabel(index)})
                </button>
              ) : null}

              {item ? (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "0.85rem",
                    padding: "0.75rem 0.9rem",
                    background:
                      item.status === "wrong"
                        ? "#f8ecec"
                        : item.status === "correct"
                          ? "#061a12"
                          : "#ffffff",
                    color: item.status === "correct" ? "#f6f4ef" : "var(--ink)",
                    border:
                      item.status === "wrong"
                        ? "2px solid #b42318"
                        : item.status === "correct"
                          ? "2px solid #009963"
                          : "1px solid var(--line)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", minWidth: 0 }}>
                    <div
                      style={{
                        flexShrink: 0,
                        minWidth: "56px",
                        padding: "0.3rem 0.45rem",
                        textAlign: "center",
                        fontFamily: "var(--mono)",
                        fontSize: "0.82rem",
                        fontWeight: 800,
                        background:
                          item.status === "wrong"
                            ? "#b42318"
                            : item.status === "correct"
                              ? "#009963"
                              : "#061a12",
                        color: item.status === "correct" ? "#061a12" : "#f6f4ef",
                      }}
                    >
                      {item.year}
                    </div>
                    <TrackCover
                      title={item.title}
                      artist={item.artist}
                      initialCover={item.cover}
                      size={44}
                    />
                    <div style={{ display: "grid", gap: "0.15rem", minWidth: 0 }}>
                      <strong style={{ fontSize: "0.96rem", lineHeight: 1.2 }}>{item.title}</strong>
                      <span
                        style={{
                          fontFamily: "var(--mono)",
                          fontSize: "0.7rem",
                          letterSpacing: "0.05em",
                          textTransform: "uppercase",
                          opacity: item.status === "correct" ? 0.85 : 0.72,
                        }}
                      >
                        {item.artist}
                      </span>
                    </div>
                  </div>
                  <Link
                    href={item.sourcePath}
                    style={{
                      flexShrink: 0,
                      fontFamily: "var(--mono)",
                      fontSize: "0.66rem",
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                      textDecoration: "none",
                      color: item.status === "correct" ? "#009963" : "var(--muted)",
                    }}
                  >
                    {item.sourceLabel} →
                  </Link>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
