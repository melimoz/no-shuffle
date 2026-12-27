"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { GameLeaderboard } from "@/components/GameLeaderboard";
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

type YearGroup = {
  year: number;
  items: PlacedTrack[];
  startIndex: number;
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

    const [anchor, ...remaining] = shuffled;
    const diffYearIdx = remaining.findIndex((item) => item.year !== anchor.year);
    let next: TimelineTrack;
    let rest: TimelineTrack[];

    if (diffYearIdx >= 0) {
      next = remaining[diffYearIdx];
      rest = [...remaining.slice(0, diffYearIdx), ...remaining.slice(diffYearIdx + 1)];
    } else {
      [next, ...rest] = remaining;
    }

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

  const yearGroups = useMemo<YearGroup[]>(() => {
    const groups: YearGroup[] = [];
    for (let i = 0; i < timeline.length; i += 1) {
      const item = timeline[i];
      const last = groups[groups.length - 1];
      if (last && last.year === item.year) {
        last.items.push(item);
      } else {
        groups.push({ year: item.year, items: [item], startIndex: i });
      }
    }
    return groups;
  }, [timeline]);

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

  return (
    <div style={{ display: "grid", gap: "0.75rem" }}>
      <style>{`
        .timeline-slot-btn {
          width: 100%;
          padding: 0.42rem 0.75rem;
          background: #eef7f2;
          border: 1.5px solid #009963;
          color: #061a12;
          font-family: var(--mono);
          font-size: 0.78rem;
          font-weight: 700;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          cursor: pointer;
          transition: background 120ms ease, color 120ms ease;
          text-align: center;
        }
        .timeline-slot-btn:hover,
        .timeline-slot-btn:focus-visible {
          background: #009963;
          color: #061a12;
          outline: none;
        }
        .timeline-same-year-btn {
          border: 1px dashed rgba(0, 153, 99, 0.85);
          background: rgba(0, 153, 99, 0.14);
          color: #061a12;
          font-family: var(--mono);
          font-size: 0.66rem;
          font-weight: 800;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          padding: 0.24rem 0.6rem;
          cursor: pointer;
          transition: background 120ms ease, color 120ms ease;
          white-space: nowrap;
        }
        .timeline-same-year-btn:hover,
        .timeline-same-year-btn:focus-visible {
          background: #009963;
          color: #061a12;
          outline: none;
        }
      `}</style>

      <div
        style={{
          position: "sticky",
          top: "0.6rem",
          zIndex: 20,
          display: "grid",
          gap: "0.5rem",
          background: "#f6f4ef",
          paddingBottom: "0.4rem",
          boxShadow: "0 8px 18px -12px rgba(6, 26, 18, 0.25)",
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.5rem",
            background: "#061a12",
            color: "#f6f4ef",
            border: "2px solid #009963",
            padding: "0.5rem 0.85rem",
          }}
        >
          <p className="kicker" style={{ margin: 0, color: "#009963", fontSize: "0.68rem" }}>
            Place each track in chronological order
          </p>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "0.85rem",
              fontFamily: "var(--mono)",
              fontSize: "0.72rem",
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
            style={{
              border: "2px solid #061a12",
              background: "#ffffff",
              padding: "0.55rem 0.85rem",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.75rem",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", minWidth: 0 }}>
              <TrackCover
                title={current.title}
                artist={current.artist}
                initialCover={current.cover}
                size={48}
              />
              <div style={{ display: "grid", gap: "0.1rem", minWidth: 0 }}>
                <span
                  style={{
                    fontFamily: "var(--mono)",
                    fontSize: "0.64rem",
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: "#009963",
                    fontWeight: 700,
                  }}
                >
                  Up next · Year hidden
                </span>
                <strong style={{ fontSize: "1rem", lineHeight: 1.15 }}>{current.title}</strong>
                <span
                  style={{
                    fontFamily: "var(--mono)",
                    fontSize: "0.7rem",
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
                fontSize: "0.66rem",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                opacity: 0.68,
              }}
            >
              Tap a slot below
            </span>
          </div>
        ) : null}
      </div>

      {lastFeedback ? (
        <div
          className="scrap"
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.75rem",
            padding: "0.6rem 0.85rem",
            border: lastFeedback.correct ? "2px solid #009963" : "2px solid #b42318",
            background: lastFeedback.correct ? "rgba(0, 153, 99, 0.06)" : "#f8ecec",
          }}
        >
          <p style={{ margin: 0, fontSize: "0.9rem" }}>
            <strong
              style={{
                fontFamily: "var(--mono)",
                fontSize: "0.7rem",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                marginRight: "0.5rem",
                color: lastFeedback.correct ? "#009963" : "#b42318",
              }}
            >
              {lastFeedback.correct
                ? "Locked in"
                : gameOver && deck.length === 0
                  ? "Cleared the deck"
                  : "Out of order"}
            </strong>
            <strong>{lastFeedback.track.artist}</strong> - “{lastFeedback.track.title}” came out in{" "}
            <strong>{lastFeedback.track.year}</strong> (from{" "}
            <Link href={lastFeedback.track.sourcePath}>{lastFeedback.track.sourceLabel}</Link>).
          </p>
          {gameOver ? (
            <button type="button" className="solid" onClick={startNewRun}>
              Play again →
            </button>
          ) : null}
        </div>
      ) : null}

      <div style={{ display: "grid", gap: "0.42rem" }}>
        {yearGroups.map((group, groupIdx) => {
          const prevYear = groupIdx > 0 ? yearGroups[groupIdx - 1].year : null;
          const slotLabel =
            prevYear === null
              ? `▲ Before ${group.year}`
              : `↔ Between ${prevYear} & ${group.year}`;
          const hasWrong = group.items.some((item) => item.status === "wrong");
          const allCorrect = group.items.every((item) => item.status === "correct");

          return (
            <div key={`year-group-${group.year}`} style={{ display: "grid", gap: "0.42rem" }}>
              {!gameOver && current ? (
                <button
                  type="button"
                  onClick={() => placeAt(group.startIndex)}
                  className="timeline-slot-btn"
                >
                  {slotLabel}
                </button>
              ) : null}

              <div
                style={{
                  border: hasWrong
                    ? "2px solid #b42318"
                    : allCorrect
                      ? "1.5px solid #009963"
                      : "1.5px solid var(--line)",
                  background: hasWrong
                    ? "#f8ecec"
                    : allCorrect
                      ? "#061a12"
                      : "#ffffff",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr auto 1fr",
                    alignItems: "center",
                    gap: "0.65rem",
                    padding: "0.35rem 0.65rem",
                    background: hasWrong
                      ? "rgba(180, 35, 24, 0.1)"
                      : allCorrect
                        ? "rgba(0, 153, 99, 0.16)"
                        : "#eef1ee",
                    borderBottom: hasWrong
                      ? "1px solid rgba(180, 35, 24, 0.25)"
                      : allCorrect
                        ? "1px solid rgba(0, 153, 99, 0.35)"
                        : "1px solid var(--line)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <span
                      style={{
                        fontFamily: "var(--mono)",
                        fontSize: "0.82rem",
                        fontWeight: 900,
                        letterSpacing: "0.02em",
                        color: hasWrong ? "#b42318" : allCorrect ? "#009963" : "#061a12",
                      }}
                    >
                      {group.year}
                    </span>
                    {group.items.length > 1 ? (
                      <span
                        style={{
                          fontFamily: "var(--mono)",
                          fontSize: "0.64rem",
                          letterSpacing: "0.06em",
                          textTransform: "uppercase",
                          color: allCorrect ? "rgba(246, 244, 239, 0.72)" : "rgba(6, 26, 18, 0.62)",
                        }}
                      >
                        {group.items.length} tracks
                      </span>
                    ) : null}
                  </div>

                  {!gameOver && current ? (
                    <button
                      type="button"
                      onClick={() => placeAt(group.startIndex + 1)}
                      className="timeline-same-year-btn"
                      style={
                        allCorrect
                          ? {
                              background: "rgba(0, 153, 99, 0.22)",
                              color: "#f6f4ef",
                              borderColor: "#009963",
                            }
                          : undefined
                      }
                    >
                      + Also {group.year}
                    </button>
                  ) : (
                    <div />
                  )}

                  <div />
                </div>

                <div style={{ display: "grid" }}>
                  {group.items.map((item, idx) => (
                    <div
                      key={item.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "0.65rem",
                        padding: "0.42rem 0.65rem",
                        borderTop:
                          idx > 0
                            ? allCorrect
                              ? "1px solid rgba(246, 244, 239, 0.12)"
                              : "1px solid rgba(6, 26, 18, 0.1)"
                            : "none",
                        background:
                          item.status === "wrong"
                            ? "#f8ecec"
                            : item.status === "correct"
                              ? "#061a12"
                              : "#ffffff",
                        color: item.status === "correct" ? "#f6f4ef" : "var(--ink)",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", minWidth: 0 }}>
                        <TrackCover
                          title={item.title}
                          artist={item.artist}
                          initialCover={item.cover}
                          size={32}
                        />
                        <div
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            alignItems: "baseline",
                            gap: "0.15rem 0.5rem",
                            minWidth: 0,
                          }}
                        >
                          <strong style={{ fontSize: "0.88rem", lineHeight: 1.15 }}>
                            {item.title}
                          </strong>
                          <span
                            style={{
                              fontFamily: "var(--mono)",
                              fontSize: "0.66rem",
                              letterSpacing: "0.04em",
                              textTransform: "uppercase",
                              opacity: item.status === "correct" ? 0.8 : 0.68,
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
                          fontSize: "0.62rem",
                          letterSpacing: "0.06em",
                          textTransform: "uppercase",
                          textDecoration: "none",
                          color: item.status === "correct" ? "#009963" : "var(--muted)",
                        }}
                      >
                        {item.sourceLabel} →
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}

        {!gameOver && current && yearGroups.length > 0 ? (
          <button
            type="button"
            onClick={() => placeAt(timeline.length)}
            className="timeline-slot-btn"
          >
            ▼ After {yearGroups[yearGroups.length - 1].year}
          </button>
        ) : null}
      </div>

      <GameLeaderboard
        game="timeline"
        score={streak}
        streak={bestStreak}
        scoreLabel="Streak"
        canSubmit={gameOver && streak > 0}
        autoSubmit={true}
      />
    </div>
  );
}
