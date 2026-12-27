"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import type { GameScoreRow, GameSlug } from "@/lib/game-scores";

const NAME_STORAGE_KEY = "noshuffle_player_name";

type GameLeaderboardProps = {
  game: GameSlug;
  score: number;
  streak?: number;
  scoreLabel?: string;
  streakLabel?: string;
  streakSuffix?: string;
  canSubmit?: boolean;
  autoSubmit?: boolean;
};

export function GameLeaderboard({
  game,
  score,
  streak = 0,
  scoreLabel = "Score",
  streakLabel = "Streak",
  streakSuffix = "",
  canSubmit = true,
  autoSubmit = false,
}: GameLeaderboardProps) {
  const [scope, setScope] = useState<"all" | "today">("all");
  const [scores, setScores] = useState<GameScoreRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [playerName, setPlayerName] = useState("");
  const [nameLoaded, setNameLoaded] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedKey, setSubmittedKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const autoAttemptedRef = useRef<string | null>(null);

  const currentRunKey = `${game}:${score}:${streak}`;

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(NAME_STORAGE_KEY);
      if (saved) setPlayerName(saved);
    } catch {
      // Ignore storage errors
    } finally {
      setNameLoaded(true);
    }
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/games/leaderboard?game=${encodeURIComponent(game)}&scope=${scope}&limit=10`, {
      cache: "no-store",
    })
      .then((res) => res.json())
      .then((data: { ok?: boolean; scores?: GameScoreRow[] }) => {
        if (!active) return;
        if (data.ok && Array.isArray(data.scores)) {
          setScores(data.scores);
        }
      })
      .catch(() => {
        // Keep existing list on transient errors
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [game, scope]);

  const submitScore = useCallback(
    async (nameToUse: string) => {
      const trimmed = nameToUse.trim();
      if (!trimmed) {
        setError("Enter a nickname first.");
        return;
      }
      if (score <= 0 && streak <= 0) {
        setError("Score at least 1 point before submitting.");
        return;
      }

      setError(null);
      setSubmitting(true);
      try {
        const res = await fetch("/api/games/leaderboard", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ game, playerName: trimmed, score, streak }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          error?: string;
          scores?: GameScoreRow[];
        };
        if (!res.ok || !data.ok) {
          setError(data.error ?? "Could not save score.");
          return;
        }
        try {
          window.localStorage.setItem(NAME_STORAGE_KEY, trimmed);
        } catch {
          // Ignore storage errors
        }
        setSubmittedKey(currentRunKey);
        if (scope === "all" && Array.isArray(data.scores)) {
          setScores(data.scores);
        } else {
          const refreshed = await fetch(
            `/api/games/leaderboard?game=${encodeURIComponent(game)}&scope=${scope}&limit=10`,
            { cache: "no-store" },
          ).then((r) => r.json());
          if (refreshed.ok && Array.isArray(refreshed.scores)) {
            setScores(refreshed.scores);
          }
        }
      } catch {
        setError("Could not save score. Try again.");
      } finally {
        setSubmitting(false);
      }
    },
    [currentRunKey, game, scope, score, streak],
  );

  useEffect(() => {
    if (!autoSubmit || !nameLoaded || !canSubmit) return;
    if (score <= 0 && streak <= 0) return;
    if (submittedKey === currentRunKey) return;
    if (autoAttemptedRef.current === currentRunKey) return;

    const trimmed = playerName.trim();
    if (!trimmed) return;

    autoAttemptedRef.current = currentRunKey;
    void submitScore(trimmed);
  }, [autoSubmit, nameLoaded, canSubmit, score, streak, submittedKey, currentRunKey, playerName, submitScore]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void submitScore(playerName);
  }

  return (
    <section className="mt-8 border border-black/15 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 pb-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-black/50">
            Global Leaderboard
          </p>
          <h2 className="text-lg font-bold tracking-tight">Top Players</h2>
        </div>
        <div className="flex items-center gap-1 border border-black/15 p-0.5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setScope("all")}
            className={`px-2.5 py-1 transition ${
              scope === "all" ? "bg-[#062e23] text-white" : "text-black/70 hover:text-black"
            }`}
          >
            All time
          </button>
          <button
            type="button"
            onClick={() => setScope("today")}
            className={`px-2.5 py-1 transition ${
              scope === "today" ? "bg-[#062e23] text-white" : "text-black/70 hover:text-black"
            }`}
          >
            Today
          </button>
        </div>
      </div>

      {canSubmit && (score > 0 || streak > 0) && submittedKey !== currentRunKey ? (
        <form onSubmit={handleSubmit} className="mt-4 flex flex-wrap items-center gap-2 border-b border-black/10 pb-4">
          <input
            type="text"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            maxLength={20}
            placeholder="Your nickname"
            className="min-w-[160px] flex-1 border border-black/20 px-3 py-2 text-sm focus:border-[#062e23] focus:outline-none"
          />
          <button
            type="submit"
            disabled={submitting}
            className="bg-[#062e23] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:opacity-90 disabled:opacity-50"
          >
            {submitting ? "Saving..." : `Post ${scoreLabel.toLowerCase()} (${score})`}
          </button>
          {error ? <p className="w-full text-xs text-red-700">{error}</p> : null}
        </form>
      ) : submittedKey === currentRunKey ? (
        <p className="mt-4 border-b border-black/10 pb-4 text-xs font-semibold text-[#062e23]">
          Score posted to the global board{playerName.trim() ? ` as ${playerName.trim()}` : ""}.
        </p>
      ) : null}

      <div className="mt-4 overflow-x-auto">
        {loading ? (
          <p className="py-4 text-sm text-black/50">Loading scores...</p>
        ) : scores.length === 0 ? (
          <p className="py-4 text-sm text-black/50">No scores yet. Be the first on the board.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-black/10 text-[11px] uppercase tracking-[0.12em] text-black/50">
                <th className="py-2 pr-3">#</th>
                <th className="py-2 pr-3">Player</th>
                <th className="py-2 pr-3 text-right">{scoreLabel}</th>
                <th className="py-2 text-right">{streakLabel}</th>
              </tr>
            </thead>
            <tbody>
              {scores.map((row, idx) => (
                <tr key={row.id} className="border-b border-black/5 last:border-b-0">
                  <td className="py-2 pr-3 font-mono text-xs text-black/50">{idx + 1}</td>
                  <td className="py-2 pr-3 font-semibold">{row.playerName}</td>
                  <td className="py-2 pr-3 text-right font-mono">{row.score}</td>
                  <td className="py-2 text-right font-mono text-black/70">
                    {row.streak}
                    {streakSuffix}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
