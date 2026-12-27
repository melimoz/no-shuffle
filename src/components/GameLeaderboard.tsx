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
    <section
      style={{
        marginTop: "1.5rem",
        background: "#ffffff",
        color: "#061a12",
        border: "2px solid #061a12",
        boxShadow: "5px 5px 0 #009963",
        overflow: "hidden",
      }}
    >
      {/* Header bar */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.75rem",
          background: "#061a12",
          color: "#f6f4ef",
          padding: "0.75rem 1.1rem",
          borderBottom: "2px solid #009963",
        }}
      >
        <div>
          <p
            style={{
              margin: 0,
              fontFamily: "var(--mono)",
              fontSize: "0.64rem",
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "#009963",
            }}
          >
            Global Leaderboard
          </p>
          <h2
            style={{
              margin: "0.15rem 0 0",
              fontSize: "1.15rem",
              fontWeight: 900,
              letterSpacing: "-0.01em",
              textTransform: "uppercase",
            }}
          >
            Top Players
          </h2>
        </div>

        <div
          style={{
            display: "inline-flex",
            border: "1px solid rgba(246, 244, 239, 0.3)",
            background: "rgba(246, 244, 239, 0.08)",
            padding: "2px",
            gap: "2px",
          }}
        >
          <button
            type="button"
            onClick={() => setScope("all")}
            style={{
              fontFamily: "var(--mono)",
              fontSize: "0.66rem",
              fontWeight: 800,
              letterSpacing: "0.07em",
              textTransform: "uppercase",
              padding: "0.28rem 0.65rem",
              border: 0,
              cursor: "pointer",
              background: scope === "all" ? "#009963" : "transparent",
              color: scope === "all" ? "#061a12" : "rgba(246, 244, 239, 0.85)",
            }}
          >
            All time
          </button>
          <button
            type="button"
            onClick={() => setScope("today")}
            style={{
              fontFamily: "var(--mono)",
              fontSize: "0.66rem",
              fontWeight: 800,
              letterSpacing: "0.07em",
              textTransform: "uppercase",
              padding: "0.28rem 0.65rem",
              border: 0,
              cursor: "pointer",
              background: scope === "today" ? "#009963" : "transparent",
              color: scope === "today" ? "#061a12" : "rgba(246, 244, 239, 0.85)",
            }}
          >
            Today
          </button>
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: "0.95rem 1.1rem 1.1rem" }}>
        {canSubmit && (score > 0 || streak > 0) && submittedKey !== currentRunKey ? (
          <form
            onSubmit={handleSubmit}
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "0.5rem",
              paddingBottom: "0.9rem",
              marginBottom: "0.9rem",
              borderBottom: "1px solid rgba(6, 26, 18, 0.14)",
            }}
          >
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              maxLength={20}
              placeholder="Your nickname"
              style={{
                flex: "1 1 180px",
                minWidth: "150px",
                padding: "0.48rem 0.7rem",
                border: "1.5px solid #061a12",
                background: "#f6f4ef",
                color: "#061a12",
                fontFamily: "var(--mono)",
                fontSize: "0.82rem",
              }}
            />
            <button
              type="submit"
              disabled={submitting}
              style={{
                background: "#009963",
                color: "#061a12",
                border: "1.5px solid #061a12",
                padding: "0.48rem 0.95rem",
                fontFamily: "var(--mono)",
                fontSize: "0.7rem",
                fontWeight: 800,
                letterSpacing: "0.07em",
                textTransform: "uppercase",
                cursor: submitting ? "default" : "pointer",
                opacity: submitting ? 0.6 : 1,
                whiteSpace: "nowrap",
              }}
            >
              {submitting ? "Saving..." : `Post ${scoreLabel.toLowerCase()} (${score})`}
            </button>
            {error ? (
              <p
                style={{
                  width: "100%",
                  margin: "0.2rem 0 0",
                  fontFamily: "var(--mono)",
                  fontSize: "0.72rem",
                  color: "#b42318",
                }}
              >
                {error}
              </p>
            ) : null}
          </form>
        ) : submittedKey === currentRunKey ? (
          <p
            style={{
              margin: "0 0 0.85rem",
              padding: "0.45rem 0.7rem",
              background: "#eef7f2",
              borderLeft: "3px solid #009963",
              fontFamily: "var(--mono)",
              fontSize: "0.74rem",
              fontWeight: 700,
              color: "#061a12",
            }}
          >
            Score posted to the global board{playerName.trim() ? ` as ${playerName.trim()}` : ""}.
          </p>
        ) : null}

        {loading ? (
          <p
            style={{
              margin: 0,
              padding: "0.6rem 0",
              fontFamily: "var(--mono)",
              fontSize: "0.78rem",
              opacity: 0.6,
            }}
          >
            Loading scores...
          </p>
        ) : scores.length === 0 ? (
          <p
            style={{
              margin: 0,
              padding: "0.6rem 0",
              fontFamily: "var(--mono)",
              fontSize: "0.78rem",
              opacity: 0.6,
            }}
          >
            No scores yet. Be the first on the board.
          </p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
              <thead>
                <tr
                  style={{
                    borderBottom: "2px solid #061a12",
                    fontFamily: "var(--mono)",
                    fontSize: "0.66rem",
                    fontWeight: 800,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: "rgba(6, 26, 18, 0.65)",
                  }}
                >
                  <th style={{ padding: "0.4rem 0.6rem 0.45rem 0", textAlign: "left", width: "44px" }}>#</th>
                  <th style={{ padding: "0.4rem 0.6rem 0.45rem 0", textAlign: "left" }}>Player</th>
                  <th style={{ padding: "0.4rem 0.6rem 0.45rem 0", textAlign: "right" }}>{scoreLabel}</th>
                  <th style={{ padding: "0.4rem 0 0.45rem 0.6rem", textAlign: "right" }}>{streakLabel}</th>
                </tr>
              </thead>
              <tbody>
                {scores.map((row, idx) => {
                  const isFirst = idx === 0;
                  return (
                    <tr
                      key={row.id}
                      style={{
                        borderBottom:
                          idx === scores.length - 1 ? "none" : "1px solid rgba(6, 26, 18, 0.1)",
                        background: isFirst ? "rgba(0, 153, 99, 0.08)" : "transparent",
                      }}
                    >
                      <td style={{ padding: "0.55rem 0.6rem 0.55rem 0", verticalAlign: "middle" }}>
                        {isFirst ? (
                          <span
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                              minWidth: "22px",
                              height: "22px",
                              padding: "0 0.3rem",
                              background: "#009963",
                              color: "#061a12",
                              fontFamily: "var(--mono)",
                              fontSize: "0.7rem",
                              fontWeight: 900,
                            }}
                          >
                            1
                          </span>
                        ) : (
                          <span
                            style={{
                              paddingLeft: "0.4rem",
                              fontFamily: "var(--mono)",
                              fontSize: "0.78rem",
                              color: "rgba(6, 26, 18, 0.55)",
                            }}
                          >
                            {idx + 1}
                          </span>
                        )}
                      </td>
                      <td
                        style={{
                          padding: "0.55rem 0.6rem 0.55rem 0",
                          fontWeight: isFirst ? 800 : 600,
                          color: "#061a12",
                        }}
                      >
                        {row.playerName}
                      </td>
                      <td
                        style={{
                          padding: "0.55rem 0.6rem 0.55rem 0",
                          textAlign: "right",
                          fontFamily: "var(--mono)",
                          fontWeight: 800,
                          fontSize: "0.95rem",
                        }}
                      >
                        {row.score}
                      </td>
                      <td
                        style={{
                          padding: "0.55rem 0 0.55rem 0.6rem",
                          textAlign: "right",
                          fontFamily: "var(--mono)",
                          fontSize: "0.84rem",
                          color: "rgba(6, 26, 18, 0.72)",
                        }}
                      >
                        {row.streak}
                        {streakSuffix}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
