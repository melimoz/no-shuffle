"use client";

import { useEffect, useMemo, useState } from "react";
import {
  GRID_RULES,
  formatDuration,
  validateGridCell,
  type GridTrack,
  type ShuffleGridBoard,
} from "@/lib/shuffle-grid";

type CellState = {
  track: GridTrack;
  correct: true;
};

type SavedState = {
  cells: Record<string, CellState>;
  guessesLeft: number;
  usedIds: string[];
  revealed: boolean;
  reported?: boolean;
};

type GridStats = {
  plays: number;
  average: number | null;
};

const MAX_GUESSES = 9;

function cellKey(row: number, col: number) {
  return `${row}-${col}`;
}

export function ShuffleGridGame({ board }: { board: ShuffleGridBoard }) {
  const storageKey = `shuffle-grid:${board.id}`;
  const [loaded, setLoaded] = useState(false);
  const [cells, setCells] = useState<Record<string, CellState>>({});
  const [guessesLeft, setGuessesLeft] = useState(MAX_GUESSES);
  const [usedIds, setUsedIds] = useState<string[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [reported, setReported] = useState(false);
  const [stats, setStats] = useState<GridStats>({ plays: 0, average: null });

  const [activeCell, setActiveCell] = useState<{ row: number; col: number } | null>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GridTrack[]>([]);
  const [searching, setSearching] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<SavedState>;
        if (parsed.cells) setCells(parsed.cells);
        if (typeof parsed.guessesLeft === "number") setGuessesLeft(parsed.guessesLeft);
        if (Array.isArray(parsed.usedIds)) setUsedIds(parsed.usedIds);
        if (typeof parsed.revealed === "boolean") setRevealed(parsed.revealed);
        if (typeof parsed.reported === "boolean") setReported(parsed.reported);
      }
    } catch {
      // Ignore storage errors
    } finally {
      setLoaded(true);
    }
  }, [storageKey]);

  useEffect(() => {
    if (!loaded) return;
    try {
      const payload: SavedState = { cells, guessesLeft, usedIds, revealed, reported };
      window.localStorage.setItem(storageKey, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
  }, [loaded, storageKey, cells, guessesLeft, usedIds, revealed, reported]);

  useEffect(() => {
    let active = true;
    fetch(`/api/shuffle-grid/stats?boardId=${encodeURIComponent(board.id)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: GridStats | null) => {
        if (active && data && typeof data.plays === "number") {
          setStats({ plays: data.plays, average: data.average ?? null });
        }
      })
      .catch(() => {
        // Ignore stats fetch error
      });
    return () => {
      active = false;
    };
  }, [board.id]);

  const solvedCount = useMemo(() => Object.keys(cells).length, [cells]);
  const isFinished = solvedCount === 9 || guessesLeft === 0 || revealed;

  useEffect(() => {
    if (!loaded || !isFinished || reported) return;
    setReported(true);
    fetch("/api/shuffle-grid/stats", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ boardId: board.id, score: solvedCount }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: GridStats | null) => {
        if (data && typeof data.plays === "number") {
          setStats({ plays: data.plays, average: data.average ?? null });
        }
      })
      .catch(() => {
        // Ignore submit error
      });
  }, [loaded, isFinished, reported, board.id, solvedCount]);

  useEffect(() => {
    if (!activeCell) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearching(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setSearching(true);
      try {
        const response = await fetch(
          `/api/shuffle-grid/search?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal },
        );
        const body = (await response.json()) as { results?: GridTrack[] };
        setResults(body.results ?? []);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setResults([]);
        }
      } finally {
        setSearching(false);
      }
    }, 250);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [query, activeCell]);

  function openCell(row: number, col: number) {
    if (isFinished || cells[cellKey(row, col)]) return;
    setActiveCell({ row, col });
    setQuery("");
    setResults([]);
    setFeedback("");
  }

  function closeModal() {
    setActiveCell(null);
    setQuery("");
    setResults([]);
    setFeedback("");
  }

  function pickTrack(track: GridTrack) {
    if (!activeCell || isFinished) return;
    if (usedIds.includes(track.id)) {
      setFeedback("Already used on another square.");
      return;
    }

    const rowRuleId = board.rows[activeCell.row];
    const colRuleId = board.cols[activeCell.col];
    const check = validateGridCell(track, rowRuleId, colRuleId);
    const nextGuesses = Math.max(0, guessesLeft - 1);
    setGuessesLeft(nextGuesses);

    if (check.valid) {
      const key = cellKey(activeCell.row, activeCell.col);
      setCells((prev) => ({ ...prev, [key]: { track, correct: true } }));
      setUsedIds((prev) => [...prev, track.id]);
      closeModal();
      return;
    }

    const rowLabel = GRID_RULES[rowRuleId].label;
    const colLabel = GRID_RULES[colRuleId].label;
    if (!check.rowMatch && !check.colMatch) {
      setFeedback(`“${track.title}” missed both ${rowLabel} and ${colLabel}.`);
    } else if (!check.rowMatch) {
      setFeedback(`“${track.title}” matched ${colLabel}, but not ${rowLabel}.`);
    } else {
      setFeedback(`“${track.title}” matched ${rowLabel}, but not ${colLabel}.`);
    }

    if (nextGuesses === 0) {
      setActiveCell(null);
    }
  }

  async function shareResult() {
    const lines: string[] = [];
    lines.push(`${board.title} · ${solvedCount}/9`);
    for (let r = 0; r < 3; r++) {
      let rowStr = "";
      for (let c = 0; c < 3; c++) {
        rowStr += cells[cellKey(r, c)] ? "🟩" : "⬜";
      }
      lines.push(rowStr);
    }
    lines.push(`${window.location.origin}/shuffle-grid`);

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  function resetBoard() {
    setCells({});
    setGuessesLeft(MAX_GUESSES);
    setUsedIds([]);
    setRevealed(false);
    setFeedback("");
    setActiveCell(null);
    try {
      const payload: SavedState = {
        cells: {},
        guessesLeft: MAX_GUESSES,
        usedIds: [],
        revealed: false,
        reported,
      };
      window.localStorage.setItem(storageKey, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
  }

  return (
    <div style={{ maxWidth: "680px", margin: "0 auto" }}>
      {/* Top status bar */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.75rem",
          marginBottom: "1.5rem",
          padding: "0.75rem 1rem",
          border: "1px solid var(--line)",
          background: "rgba(255, 255, 255, 0.55)",
          fontFamily: "var(--font-mono)",
          fontSize: "0.74rem",
          letterSpacing: "0.06em",
          textTransform: "uppercase",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: "1.1rem", alignItems: "center" }}>
          <span>
            Score <strong style={{ color: "var(--moss-deep, #0f5b3f)", fontSize: "0.86rem" }}>{solvedCount}/9</strong>
          </span>
          <span style={{ opacity: 0.35 }}>|</span>
          <span>
            Guesses <strong style={{ fontSize: "0.86rem" }}>{guessesLeft}</strong>
          </span>
          {stats.plays > 0 && stats.average !== null ? (
            <>
              <span style={{ opacity: 0.35 }}>|</span>
              <span style={{ opacity: 0.85 }}>
                Avg <strong>{stats.average.toFixed(1)}</strong> ({stats.plays})
              </span>
            </>
          ) : null}
        </div>
        <div style={{ display: "flex", gap: "0.45rem" }}>
          {!isFinished ? (
            <button
              type="button"
              onClick={() => setRevealed(true)}
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.68rem",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                padding: "0.35rem 0.7rem",
                border: "1px solid var(--line)",
                background: "transparent",
                color: "inherit",
                cursor: "pointer",
              }}
            >
              Give up
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void shareResult()}
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "0.68rem",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                padding: "0.38rem 0.85rem",
                border: "1px solid var(--moss-deep, #0f5b3f)",
                background: "var(--moss-deep, #0f5b3f)",
                color: "#f7f4ee",
                cursor: "pointer",
              }}
            >
              {copied ? "Copied!" : "Share result"}
            </button>
          )}
          <button
            type="button"
            onClick={resetBoard}
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.68rem",
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              padding: "0.35rem 0.7rem",
              border: "1px solid var(--line)",
              background: "transparent",
              color: "inherit",
              cursor: "pointer",
            }}
          >
            Reset
          </button>
        </div>
      </div>

      {/* 3x3 Grid with row/col headers */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(108px, 0.85fr) repeat(3, minmax(0, 1fr))",
          gap: "0.6rem",
          alignItems: "stretch",
        }}
      >
        {/* Top-left empty corner */}
        <div aria-hidden="true" />

        {/* Column headers */}
        {board.cols.map((colId) => {
          const rule = GRID_RULES[colId];
          return (
            <div
              key={colId}
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                alignItems: "center",
                textAlign: "center",
                padding: "0.25rem 0.25rem 0.35rem",
              }}
            >
              <strong style={{ fontSize: "0.9rem", lineHeight: 1.15 }}>{rule.label}</strong>
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.62rem",
                  lineHeight: 1.3,
                  opacity: 0.65,
                  marginTop: "0.2rem",
                  maxWidth: "16ch",
                }}
              >
                {rule.hint}
              </span>
            </div>
          );
        })}

        {/* Rows */}
        {board.rows.map((rowId, rIndex) => {
          const rowRule = GRID_RULES[rowId];
          return (
            <div key={rowId} style={{ display: "contents" }}>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "flex-end",
                  padding: "0.5rem 0.65rem 0.5rem 0.25rem",
                  textAlign: "right",
                }}
              >
                <strong style={{ fontSize: "0.9rem", lineHeight: 1.15 }}>{rowRule.label}</strong>
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.62rem",
                    lineHeight: 1.3,
                    opacity: 0.65,
                    marginTop: "0.2rem",
                    maxWidth: "15ch",
                  }}
                >
                  {rowRule.hint}
                </span>
              </div>

              {board.cols.map((colId, cIndex) => {
                const key = cellKey(rIndex, cIndex);
                const solved = cells[key];
                const colRule = GRID_RULES[colId];
                const isMissed = !solved && isFinished;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => openCell(rIndex, cIndex)}
                    disabled={Boolean(solved) || isFinished}
                    aria-label={`${rowRule.label} and ${colRule.label}`}
                    style={{
                      position: "relative",
                      aspectRatio: "1 / 1",
                      minHeight: "118px",
                      padding: solved ? "0.55rem" : "0.5rem",
                      border: solved
                        ? "2px solid var(--moss-deep, #0f5b3f)"
                        : isMissed
                          ? "1px dashed rgba(0, 0, 0, 0.22)"
                          : "1px solid var(--line)",
                      background: solved
                        ? "rgba(15, 91, 63, 0.08)"
                        : isMissed
                          ? "rgba(0, 0, 0, 0.02)"
                          : "rgba(255, 255, 255, 0.7)",
                      color: "inherit",
                      cursor: solved || isFinished ? "default" : "pointer",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      textAlign: "center",
                      gap: "0.35rem",
                      overflow: "hidden",
                      transition: "border-color 0.15s ease, background 0.15s ease",
                    }}
                  >
                    {solved ? (
                      <>
                        {solved.track.artworkUrl ? (
                          <img
                            src={solved.track.artworkUrl}
                            alt=""
                            style={{
                              width: "62px",
                              height: "62px",
                              objectFit: "cover",
                              border: "1px solid rgba(0, 0, 0, 0.14)",
                              boxShadow: "0 2px 6px rgba(0, 0, 0, 0.08)",
                              flexShrink: 0,
                            }}
                          />
                        ) : null}
                        <span style={{ minWidth: 0, maxWidth: "100%", display: "flex", flexDirection: "column", gap: "0.1rem" }}>
                          <span
                            style={{
                              fontSize: "0.75rem",
                              fontWeight: 700,
                              lineHeight: 1.15,
                              display: "-webkit-box",
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: "vertical",
                              overflow: "hidden",
                            }}
                          >
                            {solved.track.title}
                          </span>
                          <span
                            style={{
                              fontSize: "0.66rem",
                              opacity: 0.76,
                              lineHeight: 1.15,
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              maxWidth: "100%",
                            }}
                          >
                            {solved.track.artist}
                          </span>
                        </span>
                      </>
                    ) : (
                      <span
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontSize: "0.66rem",
                          letterSpacing: "0.08em",
                          opacity: isMissed ? 0.38 : 0.55,
                          textTransform: "uppercase",
                        }}
                      >
                        {isMissed ? "Missed" : "+ Guess"}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Inline feedback when a guess misses */}
      {feedback && !activeCell ? (
        <p
          style={{
            marginTop: "1.1rem",
            padding: "0.7rem 0.95rem",
            borderLeft: "3px solid #8a2c2c",
            background: "rgba(138, 44, 44, 0.06)",
            fontFamily: "var(--font-mono)",
            fontSize: "0.75rem",
            lineHeight: 1.4,
          }}
        >
          {feedback}
        </p>
      ) : null}

      {/* Search modal */}
      {activeCell ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pick a song"
          onClick={closeModal}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
            zIndex: 100,
          }}
        >
          <div
            onClick={(event) => event.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: "480px",
              background: "#f7f4ee",
              color: "#1a1a1a",
              border: "2px solid var(--moss-deep, #0f5b3f)",
              padding: "1.1rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.75rem",
              maxHeight: "85vh",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "0.5rem" }}>
              <div>
                <p
                  style={{
                    margin: 0,
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.68rem",
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: "var(--moss-deep, #0f5b3f)",
                    fontWeight: 700,
                  }}
                >
                  Matching intersection
                </p>
                <p style={{ margin: "0.15rem 0 0", fontWeight: 700, fontSize: "0.95rem" }}>
                  {GRID_RULES[board.rows[activeCell.row]].label} ×{" "}
                  {GRID_RULES[board.cols[activeCell.col]].label}
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.7rem",
                  textTransform: "uppercase",
                  padding: "0.25rem 0.5rem",
                  border: "1px solid var(--line)",
                  background: "transparent",
                  cursor: "pointer",
                }}
              >
                Close
              </button>
            </div>

            <input
              type="search"
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search song or artist..."
              style={{
                width: "100%",
                padding: "0.55rem 0.7rem",
                fontFamily: "var(--font-mono)",
                fontSize: "0.85rem",
                border: "1px solid var(--line)",
                background: "#fff",
                color: "#111",
              }}
            />

            {feedback ? (
              <p
                style={{
                  margin: 0,
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.74rem",
                  color: "#8a2c2c",
                }}
              >
                {feedback}
              </p>
            ) : null}

            <div style={{ overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.4rem" }}>
              {searching ? (
                <p style={{ margin: "0.5rem 0", fontFamily: "var(--font-mono)", fontSize: "0.74rem", opacity: 0.7 }}>
                  Searching iTunes...
                </p>
              ) : results.length > 0 ? (
                results.map((track) => {
                  const alreadyUsed = usedIds.includes(track.id);
                  return (
                    <button
                      key={track.id}
                      type="button"
                      disabled={alreadyUsed}
                      onClick={() => pickTrack(track)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.65rem",
                        textAlign: "left",
                        padding: "0.45rem 0.55rem",
                        border: "1px solid var(--line)",
                        background: alreadyUsed ? "rgba(0,0,0,0.05)" : "#fff",
                        opacity: alreadyUsed ? 0.5 : 1,
                        cursor: alreadyUsed ? "default" : "pointer",
                      }}
                    >
                      {track.artworkUrl ? (
                        <img
                          src={track.artworkUrl}
                          alt=""
                          style={{ width: "38px", height: "38px", objectFit: "cover", flexShrink: 0 }}
                        />
                      ) : null}
                      <span style={{ minWidth: 0, flex: 1 }}>
                        <strong style={{ display: "block", fontSize: "0.84rem", lineHeight: 1.2 }}>
                          {track.title}
                        </strong>
                        <span style={{ display: "block", fontSize: "0.74rem", opacity: 0.75 }}>
                          {track.artist} · {track.year || "—"} · {formatDuration(track.durationMs)}
                        </span>
                      </span>
                      {alreadyUsed ? (
                        <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.65rem", textTransform: "uppercase" }}>
                          Used
                        </span>
                      ) : null}
                    </button>
                  );
                })
              ) : query.trim().length >= 2 ? (
                <p style={{ margin: "0.5rem 0", fontFamily: "var(--font-mono)", fontSize: "0.74rem", opacity: 0.7 }}>
                  No tracks found.
                </p>
              ) : (
                <p style={{ margin: "0.5rem 0", fontFamily: "var(--font-mono)", fontSize: "0.74rem", opacity: 0.7 }}>
                  Type at least 2 letters to search. Note: release years reflect the iTunes edition shown.
                </p>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
