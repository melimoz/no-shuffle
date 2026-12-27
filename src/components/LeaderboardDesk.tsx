"use client";

import { useCallback, useEffect, useState } from "react";
import type { GameScoreRow, GameSlug } from "@/lib/game-scores";

const GAME_SLUGS: GameSlug[] = [
  "shuffle-grid",
  "odd-one-out",
  "lyric-match",
  "cover-art",
  "timeline",
];

const GAME_LABELS: Record<GameSlug, string> = {
  "shuffle-grid": "Shuffle Grid",
  "odd-one-out": "Odd One Out",
  "lyric-match": "Lyric Match",
  "cover-art": "Cover Art",
  timeline: "Timeline",
};

function formatDate(iso: string) {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso.slice(0, 16);
  return parsed.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function LeaderboardDesk() {
  const [filter, setFilter] = useState<"all" | GameSlug>("all");
  const [scores, setScores] = useState<GameScoreRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);
  const [status, setStatus] = useState("");

  const loadScores = useCallback(async (selected: "all" | GameSlug) => {
    setLoading(true);
    setStatus("");
    try {
      const qs =
        selected === "all"
          ? "recent=1&limit=150"
          : `recent=1&game=${encodeURIComponent(selected)}&limit=150`;
      const res = await fetch(`/api/games/leaderboard?${qs}`, { cache: "no-store" });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        scores?: GameScoreRow[];
        error?: string;
      } | null;
      if (!res.ok || !data?.ok) {
        setStatus(data?.error ?? "Couldn’t load scores.");
        return;
      }
      setScores(Array.isArray(data.scores) ? data.scores : []);
    } catch {
      setStatus("Couldn’t load scores.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadScores(filter);
  }, [filter, loadScores]);

  async function deleteOne(row: GameScoreRow) {
    const ok = window.confirm(
      `Delete ${row.playerName}’s score of ${row.score} on ${GAME_LABELS[row.game]}?`,
    );
    if (!ok) return;

    setBusyId(row.id);
    setStatus("");
    try {
      const res = await fetch(`/api/games/leaderboard?id=${encodeURIComponent(row.id)}`, {
        method: "DELETE",
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (!res.ok || !data?.ok) {
        setStatus(data?.error ?? "Couldn’t delete that score.");
        return;
      }
      setScores((prev) => prev.filter((item) => item.id !== row.id));
      setStatus(`Deleted ${row.playerName}’s score (${row.score}).`);
    } catch {
      setStatus("Couldn’t delete that score.");
    } finally {
      setBusyId(null);
    }
  }

  async function clearFilteredGame() {
    if (filter === "all") return;
    const label = GAME_LABELS[filter];
    const ok = window.confirm(`Delete ALL posted scores for ${label}? This cannot be undone.`);
    if (!ok) return;

    setClearing(true);
    setStatus("");
    try {
      const res = await fetch(`/api/games/leaderboard?game=${encodeURIComponent(filter)}`, {
        method: "DELETE",
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        deletedCount?: number;
        error?: string;
      } | null;
      if (!res.ok || !data?.ok) {
        setStatus(data?.error ?? "Couldn’t clear scores.");
        return;
      }
      setScores([]);
      setStatus(`Cleared ${data.deletedCount ?? 0} scores from ${label}.`);
    } catch {
      setStatus("Couldn’t clear scores.");
    } finally {
      setClearing(false);
    }
  }

  return (
    <div className="video-desk">
      <p className="kicker">Games</p>
      <h1>Leaderboard</h1>
      <p className="hint">
        Remove test runs or bad entries from the global arcade leaderboards.
      </p>

      <div
        className="artist-photo-tools"
        style={{ alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem" }}
      >
        <div className="service-toggle" role="tablist" aria-label="Filter scores by game">
          <button
            type="button"
            role="tab"
            aria-selected={filter === "all"}
            aria-pressed={filter === "all"}
            onClick={() => setFilter("all")}
          >
            All games
          </button>
          {GAME_SLUGS.map((slug) => (
            <button
              key={slug}
              type="button"
              role="tab"
              aria-selected={filter === slug}
              aria-pressed={filter === slug}
              onClick={() => setFilter(slug)}
            >
              {GAME_LABELS[slug]}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
          <button
            type="button"
            className="inline-button"
            onClick={() => void loadScores(filter)}
            disabled={loading || clearing}
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
          {filter !== "all" && scores.length > 0 ? (
            <button
              type="button"
              className="inline-button"
              onClick={() => void clearFilteredGame()}
              disabled={clearing || loading}
            >
              {clearing ? "Clearing..." : `Clear all ${GAME_LABELS[filter]}`}
            </button>
          ) : null}
        </div>
      </div>

      {status ? <p className="studio-status">{status}</p> : null}

      {loading ? (
        <p className="hint">Loading scores...</p>
      ) : scores.length === 0 ? (
        <p className="hint">No posted scores found for this view.</p>
      ) : (
        <div style={{ overflowX: "auto", marginTop: "0.75rem" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.9rem" }}>
            <thead>
              <tr
                style={{
                  borderBottom: "1px solid var(--line)",
                  textAlign: "left",
                  fontFamily: "var(--mono)",
                  fontSize: "0.7rem",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  opacity: 0.7,
                }}
              >
                <th style={{ padding: "0.5rem 0.6rem 0.5rem 0" }}>Game</th>
                <th style={{ padding: "0.5rem 0.6rem" }}>Player</th>
                <th style={{ padding: "0.5rem 0.6rem", textAlign: "right" }}>Score</th>
                <th style={{ padding: "0.5rem 0.6rem", textAlign: "right" }}>Streak / Acc</th>
                <th style={{ padding: "0.5rem 0.6rem" }}>Posted</th>
                <th style={{ padding: "0.5rem 0 0.5rem 0.6rem", textAlign: "right" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {scores.map((row) => (
                <tr key={row.id} style={{ borderBottom: "1px solid rgba(0,0,0,0.08)" }}>
                  <td style={{ padding: "0.55rem 0.6rem 0.55rem 0", whiteSpace: "nowrap" }}>
                    {GAME_LABELS[row.game] ?? row.game}
                  </td>
                  <td style={{ padding: "0.55rem 0.6rem", fontWeight: 600 }}>{row.playerName}</td>
                  <td style={{ padding: "0.55rem 0.6rem", textAlign: "right", fontFamily: "var(--mono)" }}>
                    {row.score}
                  </td>
                  <td style={{ padding: "0.55rem 0.6rem", textAlign: "right", fontFamily: "var(--mono)" }}>
                    {row.streak}
                    {row.game === "shuffle-grid" ? "%" : ""}
                  </td>
                  <td style={{ padding: "0.55rem 0.6rem", whiteSpace: "nowrap", fontSize: "0.82rem", opacity: 0.75 }}>
                    {formatDate(row.createdAt)}
                  </td>
                  <td style={{ padding: "0.55rem 0 0.55rem 0.6rem", textAlign: "right" }}>
                    <button
                      type="button"
                      className="inline-button"
                      disabled={busyId === row.id || clearing}
                      onClick={() => void deleteOne(row)}
                    >
                      {busyId === row.id ? "Deleting..." : "Delete"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
