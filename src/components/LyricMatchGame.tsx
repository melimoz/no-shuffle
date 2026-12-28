"use client";

import { useCallback, useEffect, useState } from "react";
import { GameLeaderboard } from "@/components/GameLeaderboard";
import { TrackCover } from "@/components/TrackCover";
import type { Lyric } from "@/lib/lyric-types";

export type LyricDecoy = {
  artist: string;
  song: string;
  cover?: string | null;
};

type Choice = {
  key: string;
  artist: string;
  song: string;
  year?: string;
  cover?: string | null;
  correct: boolean;
};

type Round = {
  entry: Lyric;
  choices: Choice[];
};

const BEST_STREAK_STORAGE_KEY = "noshuffle_lyric_match_best_streak";

function shuffle<T>(list: T[]) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function trackKey(artist: string, song: string) {
  return `${artist.trim().toLowerCase()}::${song.trim().toLowerCase()}`;
}

function buildRound(lyrics: Lyric[], decoys: LyricDecoy[], lastId?: string): Round | null {
  const active = lyrics.filter((item) => item.active && item.lyric.trim());
  if (!active.length) return null;

  const pool = active.length > 1 ? active.filter((item) => item.id !== lastId) : active;
  const entry = pool[Math.floor(Math.random() * pool.length)];
  const answerKey = trackKey(entry.artist, entry.song);

  const coverMap = new Map<string, string>();
  for (const d of decoys) {
    if (d.cover) coverMap.set(trackKey(d.artist, d.song), d.cover);
  }

  const used = new Set<string>([answerKey]);
  const wrongPool: { artist: string; song: string; year?: string; cover?: string | null }[] = [];

  const allCandidates = shuffle([
    ...active.map((l) => ({
      artist: l.artist,
      song: l.song,
      year: l.year,
      cover: coverMap.get(trackKey(l.artist, l.song)) ?? null,
    })),
    ...decoys.map((d) => ({ artist: d.artist, song: d.song, cover: d.cover ?? null })),
  ]);

  for (const item of allCandidates) {
    const key = trackKey(item.artist, item.song);
    if (used.has(key)) continue;
    used.add(key);
    wrongPool.push(item);
    if (wrongPool.length === 3) break;
  }

  if (wrongPool.length < 3) return null;

  const choices: Choice[] = shuffle([
    {
      key: `answer-${entry.id}`,
      artist: entry.artist,
      song: entry.song,
      year: entry.year,
      cover: coverMap.get(answerKey) ?? null,
      correct: true,
    },
    ...wrongPool.map((item, idx) => ({
      key: `decoy-${idx}-${item.song}`,
      artist: item.artist,
      song: item.song,
      year: item.year,
      cover: item.cover ?? null,
      correct: false,
    })),
  ]);

  return { entry, choices };
}

export function LyricMatchGame({
  lyrics,
  decoys = [],
}: {
  lyrics: Lyric[];
  decoys?: LyricDecoy[];
}) {
  const [round, setRound] = useState<Round | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [played, setPlayed] = useState(0);
  const [won, setWon] = useState(0);

  const nextRound = useCallback(() => {
    setRound((prev) => buildRound(lyrics, decoys, prev?.entry.id));
    setPicked(null);
  }, [lyrics, decoys]);

  useEffect(() => {
    setRound(buildRound(lyrics, decoys));
  }, [lyrics, decoys]);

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
      // Ignore storage errors (e.g. private browsing restrictions)
    }
  }, []);

  if (!lyrics.some((l) => l.active)) {
    return (
      <div className="scrap">
        <p className="lede">Add a few active entries to the Lyric Bank in Studio to play Lyric Match.</p>
      </div>
    );
  }

  if (!round) {
    return <p className="hint">Loading lyrics...</p>;
  }

  const pickedChoice = picked ? round.choices.find((c) => c.key === picked) ?? null : null;
  const isCorrect = pickedChoice?.correct === true;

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
        .lyric-choices-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.75rem;
        }
        @media (max-width: 600px) {
          .lyric-choices-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div
        style={{
          background: "#061a12",
          color: "#f6f4ef",
          border: "2px solid #009963",
          padding: "1.15rem 1.25rem",
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.5rem",
            marginBottom: "0.85rem",
          }}
        >
          <p className="kicker" style={{ margin: 0, color: "#009963" }}>
            Which song is this line from?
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
            <span>
              Score: {won}/{played}
            </span>
          </div>
        </div>
        <blockquote
          style={{
            margin: 0,
            fontFamily: "var(--serif)",
            fontStyle: "italic",
            fontWeight: 600,
            fontSize: "clamp(1.25rem, 2.5vw, 1.75rem)",
            lineHeight: 1.35,
            whiteSpace: "pre-line",
            color: "#f6f4ef",
          }}
        >
          “{round.entry.lyric}”
        </blockquote>
      </div>

      {picked ? (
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
              {isCorrect ? "Spot on" : "Not quite"}
            </p>
            <p style={{ margin: 0 }}>
              <strong>{round.entry.artist}</strong> - “{round.entry.song}”
              {round.entry.year ? ` (${round.entry.year})` : ""}
              {round.entry.listenUrl ? (
                <>
                  {" · "}
                  <a href={round.entry.listenUrl} target="_blank" rel="noopener noreferrer">
                    Listen →
                  </a>
                </>
              ) : null}
            </p>
          </div>
          <button type="button" className="solid" onClick={nextRound}>
            Next lyric →
          </button>
        </div>
      ) : null}

      <div className="lyric-choices-grid">
        {round.choices.map((choice) => {
          const revealed = picked !== null;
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
                padding: "0.9rem 1rem",
                background: bg,
                color,
                border,
                cursor: revealed ? "default" : "pointer",
                display: "flex",
                alignItems: "center",
                gap: "0.85rem",
              }}
            >
              <TrackCover title={choice.song} artist={choice.artist} initialCover={choice.cover} size={64} />
              <span style={{ display: "grid", gap: "0.2rem", minWidth: 0 }}>
                <strong style={{ fontSize: "1.02rem", lineHeight: 1.22 }}>{choice.song}</strong>
                <span
                  style={{
                    fontFamily: "var(--mono)",
                    fontSize: "0.74rem",
                    letterSpacing: "0.05em",
                    textTransform: "uppercase",
                    opacity: revealed && choice.correct ? 0.85 : 0.72,
                  }}
                >
                  {choice.artist}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <GameLeaderboard
        game="lyric-match"
        score={won}
        streak={bestStreak}
        scoreLabel="Score"
        canSubmit={played > 0}
      />
    </div>
  );
}
