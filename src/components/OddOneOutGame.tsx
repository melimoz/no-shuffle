"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { GameLeaderboard } from "@/components/GameLeaderboard";
import { TrackCover } from "@/components/TrackCover";

export type OddPlaylist = {
  id: string;
  title: string;
  path: string;
  tracks: { title: string; artist: string; cover?: string | null }[];
};

type Choice = {
  key: string;
  title: string;
  artist: string;
  cover?: string | null;
  isIntruder: boolean;
  playlistTitle: string;
  playlistPath: string;
};

type Round = {
  mainTitle: string;
  mainPath: string;
  intruderTitle: string;
  intruderPath: string;
  choices: Choice[];
};

const BEST_STREAK_STORAGE_KEY = "noshuffle_odd_one_out_best_streak";

function shuffle<T>(list: T[]) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function trackKey(title: string, artist: string) {
  return `${title.trim().toLowerCase()}::${artist.trim().toLowerCase()}`;
}

function buildRound(playlists: OddPlaylist[], lastMainId?: string): Round | null {
  const eligible = playlists.filter((p) => p.tracks.length >= 3);
  if (eligible.length < 2) return null;

  const mainPool = eligible.filter((p) => p.id !== lastMainId);
  const main = (mainPool.length ? mainPool : eligible)[Math.floor(Math.random() * (mainPool.length || eligible.length))];

  const uniqueMain = Array.from(
    new Map(main.tracks.map((t) => [trackKey(t.title, t.artist), t])).values(),
  );
  if (uniqueMain.length < 3) return null;
  const mainKeys = new Set(uniqueMain.map((t) => trackKey(t.title, t.artist)));

  const otherPlaylists = shuffle(eligible.filter((p) => p.id !== main.id));
  let intruder: { title: string; artist: string; cover?: string | null } | null = null;
  let intruderSource: OddPlaylist | null = null;

  for (const candidate of otherPlaylists) {
    const nonOverlap = candidate.tracks.filter((t) => !mainKeys.has(trackKey(t.title, t.artist)));
    if (nonOverlap.length > 0) {
      intruder = nonOverlap[Math.floor(Math.random() * nonOverlap.length)];
      intruderSource = candidate;
      break;
    }
  }
  if (!intruder || !intruderSource) return null;

  const pickedMain = shuffle(uniqueMain).slice(0, 3);
  const choices: Choice[] = shuffle([
    ...pickedMain.map((t, idx) => ({
      key: `main-${idx}-${t.title}`,
      title: t.title,
      artist: t.artist,
      cover: t.cover ?? null,
      isIntruder: false,
      playlistTitle: main.title,
      playlistPath: main.path,
    })),
    {
      key: `intruder-${intruder.title}`,
      title: intruder.title,
      artist: intruder.artist,
      cover: intruder.cover ?? null,
      isIntruder: true,
      playlistTitle: intruderSource.title,
      playlistPath: intruderSource.path,
    },
  ]);

  return {
    mainTitle: main.title,
    mainPath: main.path,
    intruderTitle: intruderSource.title,
    intruderPath: intruderSource.path,
    choices,
  };
}

export function OddOneOutGame({ playlists }: { playlists: OddPlaylist[] }) {
  const [round, setRound] = useState<Round | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [played, setPlayed] = useState(0);
  const [won, setWon] = useState(0);

  const nextRound = useCallback(() => {
    setRound((prev) => {
      const prevId = prev ? playlists.find((p) => p.title === prev.mainTitle)?.id : undefined;
      return buildRound(playlists, prevId);
    });
    setPicked(null);
  }, [playlists]);

  useEffect(() => {
    setRound(buildRound(playlists));
  }, [playlists]);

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

  if (playlists.filter((p) => p.tracks.length >= 3).length < 2) {
    return (
      <div className="scrap">
        <p className="lede">Need at least two published playlists with 3+ synced tracks to play Odd One Out.</p>
      </div>
    );
  }

  if (!round) {
    return <p className="hint">Loading tracks...</p>;
  }

  const pickedChoice = picked ? round.choices.find((c) => c.key === picked) ?? null : null;
  const isCorrect = pickedChoice?.isIntruder === true;

  function guess(choice: Choice) {
    if (picked) return;
    setPicked(choice.key);
    setPlayed((n) => n + 1);
    if (choice.isIntruder) {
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
        .odd-choices-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.75rem;
        }
        @media (max-width: 600px) {
          .odd-choices-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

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
          Three belong together · One is an intruder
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
              {isCorrect ? "Nailed it" : "Not quite"}
            </p>
            <p style={{ margin: 0 }}>
              The three matches are from <Link href={round.mainPath}>{round.mainTitle}</Link>. The intruder came from{" "}
              <Link href={round.intruderPath}>{round.intruderTitle}</Link>.
            </p>
          </div>
          <button type="button" className="solid" onClick={nextRound}>
            Next round →
          </button>
        </div>
      ) : null}

      <div className="odd-choices-grid">
        {round.choices.map((choice) => {
          const revealed = picked !== null;
          const isThisPicked = picked === choice.key;
          let bg = "#ffffff";
          let border = "1px solid var(--line)";
          let color = "var(--ink)";

          if (revealed) {
            if (choice.isIntruder) {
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
              <TrackCover title={choice.title} artist={choice.artist} initialCover={choice.cover} size={64} />
              <span style={{ display: "grid", gap: "0.2rem", minWidth: 0 }}>
                <strong style={{ fontSize: "1.02rem", lineHeight: 1.22 }}>{choice.title}</strong>
                <span
                  style={{
                    fontFamily: "var(--mono)",
                    fontSize: "0.74rem",
                    letterSpacing: "0.05em",
                    textTransform: "uppercase",
                    opacity: revealed && choice.isIntruder ? 0.85 : 0.72,
                  }}
                >
                  {choice.artist}
                </span>
                {revealed ? (
                  <span
                    style={{
                      marginTop: "0.25rem",
                      fontFamily: "var(--mono)",
                      fontSize: "0.66rem",
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      color: choice.isIntruder ? "#009963" : "var(--muted)",
                    }}
                  >
                    {choice.isIntruder ? "Intruder · " : ""}
                    {choice.playlistTitle}
                  </span>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>

      <GameLeaderboard
        game="odd-one-out"
        score={won}
        streak={bestStreak}
        scoreLabel="Score"
        canSubmit={played > 0}
      />
    </div>
  );
}
