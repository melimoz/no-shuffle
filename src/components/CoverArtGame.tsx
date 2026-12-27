"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { GameLeaderboard } from "./GameLeaderboard";

export type CoverArtTrack = {
  id: string;
  label: string;
  isAlbum: boolean;
  artist: string;
  cover: string;
  sourceLabel: string;
  sourcePath: string;
};

type Choice = CoverArtTrack & {
  key: string;
  correct: boolean;
};

type Round = {
  answer: CoverArtTrack;
  choices: Choice[];
  originX: number;
  originY: number;
};

const BEST_STREAK_STORAGE_KEY = "noshuffle_cover_art_best_streak";
const ZOOM_STEPS = [
  { scale: 3.1, blur: 3 },
  { scale: 2.2, blur: 1.5 },
  { scale: 1.5, blur: 0 },
];

function shuffle<T>(list: T[]) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function itemKey(artist: string, label: string) {
  return `${artist.trim().toLowerCase()}::${label.trim().toLowerCase()}`;
}

function buildRound(tracks: CoverArtTrack[], lastId?: string): Round | null {
  if (tracks.length < 4) return null;

  const pool = tracks.length > 4 ? tracks.filter((t) => t.id !== lastId) : tracks;
  const answer = pool[Math.floor(Math.random() * pool.length)];
  const answerKey = itemKey(answer.artist, answer.label);

  const decoys: CoverArtTrack[] = [];
  const used = new Set<string>([answerKey]);
  for (const candidate of shuffle(tracks)) {
    const key = itemKey(candidate.artist, candidate.label);
    if (used.has(key)) continue;
    used.add(key);
    decoys.push(candidate);
    if (decoys.length === 3) break;
  }

  if (decoys.length < 3) return null;

  const choices: Choice[] = shuffle([
    { ...answer, key: `answer-${answer.id}`, correct: true },
    ...decoys.map((item, idx) => ({
      ...item,
      key: `decoy-${idx}-${item.id}`,
      correct: false,
    })),
  ]);

  // Keep crop away from the very edges where covers are often solid color
  const originX = 20 + Math.floor(Math.random() * 61);
  const originY = 20 + Math.floor(Math.random() * 61);

  return { answer, choices, originX, originY };
}

export function CoverArtGame({ tracks }: { tracks: CoverArtTrack[] }) {
  const [round, setRound] = useState<Round | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [zoomStep, setZoomStep] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [played, setPlayed] = useState(0);
  const [won, setWon] = useState(0);

  const nextRound = useCallback(() => {
    setRound((prev) => buildRound(tracks, prev?.answer.id));
    setPicked(null);
    setZoomStep(0);
  }, [tracks]);

  useEffect(() => {
    setRound(buildRound(tracks));
  }, [tracks]);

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

  if (tracks.length < 4) {
    return (
      <div className="scrap">
        <p className="lede">Need at least four releases with synced cover art to play Cover Art.</p>
      </div>
    );
  }

  if (!round) {
    return <p className="hint">Loading covers...</p>;
  }

  const revealed = picked !== null;
  const pickedChoice = picked ? round.choices.find((c) => c.key === picked) ?? null : null;
  const isCorrect = pickedChoice?.correct === true;
  const currentZoom = revealed ? { scale: 1, blur: 0 } : ZOOM_STEPS[Math.min(zoomStep, ZOOM_STEPS.length - 1)];
  const canZoomOut = !revealed && zoomStep < ZOOM_STEPS.length - 1;

  function guess(choice: Choice) {
    if (picked) return;
    setPicked(choice.key);
    setPlayed((n) => n + 1);
    if (choice.correct) {
      setWon((n) => n + 1);
      setStreak((s) => {
        const next = s + 1;
        setBestStreak((prevBest) => {
          if (next > prevBest) {
            try {
              window.localStorage.setItem(BEST_STREAK_STORAGE_KEY, String(next));
            } catch {
              // Ignore storage errors
            }
            return next;
          }
          return prevBest;
        });
        return next;
      });
    } else {
      setStreak(0);
    }
  }

  return (
    <div style={{ display: "grid", gap: "1rem" }}>
      <style>{`
        .cover-choices-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.75rem;
        }
        @media (max-width: 600px) {
          .cover-choices-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div
        style={{
          background: "#061a12",
          color: "#f6f4ef",
          border: "2px solid #009963",
          padding: "1rem 1.15rem",
          display: "grid",
          gap: "0.9rem",
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.5rem",
          }}
        >
          <p className="kicker" style={{ margin: 0, color: "#009963" }}>
            Spot the sleeve
          </p>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "1rem",
              fontFamily: "var(--font-mono)",
              fontSize: "0.74rem",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            <span>Streak: {streak}</span>
            <span style={{ color: "#009963" }}>Best: {bestStreak}</span>
            <span>
              Score: {won}/{played}
            </span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "0.75rem",
          }}
        >
          <div
            style={{
              position: "relative",
              width: "min(300px, 76vw)",
              aspectRatio: "1 / 1",
              overflow: "hidden",
              border: "2px solid #009963",
              background: "#0d2b1f",
            }}
          >
            <img
              src={round.answer.cover}
              alt={revealed ? `${round.answer.artist} - ${round.answer.label}` : "Mystery album cover"}
              draggable={false}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
                transformOrigin: `${round.originX}% ${round.originY}%`,
                transform: `scale(${currentZoom.scale})`,
                filter: currentZoom.blur > 0 ? `blur(${currentZoom.blur}px)` : "none",
                transition: "transform 360ms cubic-bezier(0.22, 1, 0.36, 1), filter 300ms ease",
              }}
            />
          </div>

          {!revealed ? (
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <button
                type="button"
                disabled={!canZoomOut}
                onClick={() => setZoomStep((s) => Math.min(s + 1, ZOOM_STEPS.length - 1))}
                style={{
                  background: canZoomOut ? "#eef7f2" : "rgba(246, 244, 239, 0.14)",
                  color: canZoomOut ? "#061a12" : "rgba(246, 244, 239, 0.5)",
                  border: canZoomOut ? "1.5px solid #009963" : "1px solid rgba(246, 244, 239, 0.2)",
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  letterSpacing: "0.07em",
                  textTransform: "uppercase",
                  padding: "0.35rem 0.75rem",
                  cursor: canZoomOut ? "pointer" : "default",
                }}
              >
                {canZoomOut
                  ? `Zoom out (${ZOOM_STEPS.length - 1 - zoomStep} left)`
                  : "Max zoom out"}
              </button>
            </div>
          ) : null}
        </div>
      </div>

      {revealed ? (
        <div
          className="scrap"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            gap: "0.75rem",
            border: isCorrect ? "2px solid #009963" : "1px solid var(--line)",
          }}
        >
          <div>
            <p className="kicker" style={{ margin: "0 0 0.25rem" }}>
              {isCorrect ? "Good eye" : "Not quite"}
            </p>
            <p style={{ margin: 0 }}>
              <strong>{round.answer.artist}</strong> -{" "}
              {round.answer.isAlbum ? round.answer.label : `“${round.answer.label}”`} (from{" "}
              <Link href={round.answer.sourcePath}>{round.answer.sourceLabel}</Link>).
            </p>
          </div>
          <button type="button" className="solid" onClick={nextRound}>
            Next cover →
          </button>
        </div>
      ) : null}

      <div className="cover-choices-grid">
        {round.choices.map((choice) => {
          const isThisPicked = picked === choice.key;
          let bg = "#ffffff";
          let border = "1px solid var(--line)";
          let color = "var(--ink)";

          if (revealed) {
            if (choice.correct) {
              bg = "#061a12";
              border = "2px solid #009963";
              color = "#f6f4ef";
            } else if (isThisPicked) {
              bg = "#f8ecec";
              border = "2px solid #b42318";
            }
          }

          return (
            <button
              key={choice.key}
              type="button"
              disabled={revealed}
              onClick={() => guess(choice)}
              style={{
                textAlign: "left",
                padding: "0.85rem 1rem",
                background: bg,
                color,
                border,
                cursor: revealed ? "default" : "pointer",
                display: "grid",
                gap: "0.2rem",
              }}
            >
              <strong style={{ fontSize: "1rem", lineHeight: 1.25 }}>{choice.label}</strong>
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.74rem",
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  opacity: revealed && choice.correct ? 0.85 : 0.72,
                }}
              >
                {choice.artist}
              </span>
            </button>
          );
        })}
      </div>

      <GameLeaderboard
        game="cover-art"
        score={won}
        streak={bestStreak}
        scoreLabel="Score"
        canSubmit={played > 0}
      />
    </div>
  );
}
