"use client";

import { useEffect, useMemo, useState } from "react";
import { GameLeaderboard } from "@/components/GameLeaderboard";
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
  const [hoveredCell, setHoveredCell] = useState<string | null>(null);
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
  const guessesUsed = MAX_GUESSES - guessesLeft;
  const accuracy = guessesUsed > 0 ? Math.round((solvedCount / guessesUsed) * 100) : 0;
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
    <div style={{ maxWidth: "760px", margin: "0 auto" }}>
      <style>{`
        .sg-body {
          padding: 1.5rem 1.35rem 1.6rem;
          background: #f7f4ee;
        }
        .sg-grid-shell {
          display: grid;
          grid-template-columns: 155px 1fr;
          gap: 0.85rem;
          align-items: stretch;
        }
        .sg-header-row,
        .sg-cells-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 0.65rem;
        }
        .sg-row-labels {
          display: grid;
          grid-template-rows: repeat(3, minmax(0, 1fr));
          gap: 0.65rem;
        }
        .sg-label-title {
          font-size: 0.95rem;
          line-height: 1.15;
          color: #111;
        }
        .sg-label-hint {
          font-family: var(--font-mono);
          font-size: 0.64rem;
          line-height: 1.3;
          color: rgba(15, 91, 63, 0.85);
          margin-top: 0.2rem;
        }
        .sg-guess-text::after {
          content: "+ Guess";
        }
        .sg-missed-text::after {
          content: "Missed";
        }
        .sg-howto {
          margin-top: 1.25rem;
          padding: 1rem 1.15rem;
          border: 1px solid var(--line);
          background: rgba(255, 255, 255, 0.65);
        }
        .sg-howto-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 0.9rem;
          margin-top: 0.65rem;
        }
        @media (max-width: 640px) {
          .sg-body {
            padding: 0.85rem 0.6rem 1rem;
          }
          .sg-grid-shell {
            grid-template-columns: 78px 1fr;
            gap: 0.4rem;
          }
          .sg-header-row,
          .sg-cells-grid,
          .sg-row-labels {
            gap: 0.35rem;
          }
          .sg-label-title {
            font-size: 0.72rem;
            line-height: 1.18;
          }
          .sg-label-hint {
            display: none;
          }
          .sg-guess-text::after {
            content: "+";
            font-size: 1.1rem;
            font-weight: 500;
          }
          .sg-missed-text::after {
            content: "—";
          }
          .sg-cell-check {
            display: none !important;
          }
          .sg-cell-overlay {
            padding: 0.3rem 0.32rem !important;
          }
          .sg-cell-title {
            font-size: 0.66rem !important;
          }
          .sg-cell-artist {
            font-size: 0.58rem !important;
          }
          .sg-scoreboard {
            padding: 0.8rem 0.85rem !important;
            gap: 0.75rem !important;
          }
          .sg-stats-group {
            gap: 0.9rem !important;
          }
          .sg-stat-value {
            font-size: 1.12rem !important;
          }
          .sg-howto-grid {
            grid-template-columns: 1fr;
            gap: 0.6rem;
          }
        }
      `}</style>

      {/* Elevated Game Card */}
      <div
        style={{
          background: "#fff",
          border: "2px solid var(--moss-deep, #0f5b3f)",
          boxShadow: "6px 6px 0 rgba(15, 91, 63, 0.14)",
          overflow: "hidden",
        }}
      >
        {/* Bold Dark-Green Scoreboard Header */}
        <div
          className="sg-scoreboard"
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1rem",
            padding: "0.95rem 1.25rem",
            background: "var(--moss-deep, #0f5b3f)",
            color: "#f7f4ee",
          }}
        >
          <div className="sg-stats-group" style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "1.5rem" }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.62rem",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  opacity: 0.78,
                }}
              >
                Score
              </span>
              <strong className="sg-stat-value" style={{ fontSize: "1.35rem", lineHeight: 1.1, letterSpacing: "-0.02em" }}>
                {solvedCount}/9
              </strong>
            </div>

            <div style={{ width: "1px", height: "28px", background: "rgba(247, 244, 238, 0.25)" }} />

            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.62rem",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  opacity: 0.78,
                }}
              >
                Guesses left
              </span>
              <strong className="sg-stat-value" style={{ fontSize: "1.35rem", lineHeight: 1.1, letterSpacing: "-0.02em" }}>
                {guessesLeft}
              </strong>
            </div>

            {stats.plays > 0 && stats.average !== null ? (
              <>
                <div style={{ width: "1px", height: "28px", background: "rgba(247, 244, 238, 0.25)" }} />
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <span
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.62rem",
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      opacity: 0.78,
                    }}
                  >
                    Avg ({stats.plays})
                  </span>
                  <strong className="sg-stat-value" style={{ fontSize: "1.35rem", lineHeight: 1.1, letterSpacing: "-0.02em" }}>
                    {stats.average.toFixed(1)}
                  </strong>
                </div>
              </>
            ) : null}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            {!isFinished ? (
              <button
                type="button"
                onClick={() => setRevealed(true)}
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.7rem",
                  fontWeight: 600,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  padding: "0.45rem 0.85rem",
                  border: "1px solid rgba(247, 244, 238, 0.55)",
                  background: "transparent",
                  color: "#f7f4ee",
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
                  fontSize: "0.7rem",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  padding: "0.5rem 1rem",
                  border: "1px solid #f7f4ee",
                  background: "#f7f4ee",
                  color: "var(--moss-deep, #0f5b3f)",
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
                fontSize: "0.7rem",
                fontWeight: 600,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                padding: "0.45rem 0.85rem",
                border: "1px solid rgba(247, 244, 238, 0.35)",
                background: "transparent",
                color: "rgba(247, 244, 238, 0.9)",
                cursor: "pointer",
              }}
            >
              Reset
            </button>
          </div>
        </div>

        {/* Grid Body */}
        <div className="sg-body">
          <div className="sg-grid-shell">
            {/* Clean empty top-left corner */}
            <div aria-hidden="true" />

            {/* Column Headers */}
            <div className="sg-header-row">
              {board.cols.map((colId) => {
                const rule = GRID_RULES[colId];
                return (
                  <div
                    key={colId}
                    title={rule.hint}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "flex-end",
                      alignItems: "center",
                      textAlign: "center",
                      padding: "0.15rem 0.15rem 0.25rem",
                    }}
                  >
                    <strong className="sg-label-title">{rule.label}</strong>
                    <span className="sg-label-hint">{rule.hint}</span>
                  </div>
                );
              })}
            </div>

            {/* Row Labels */}
            <div className="sg-row-labels">
              {board.rows.map((rowId) => {
                const rule = GRID_RULES[rowId];
                return (
                  <div
                    key={rowId}
                    title={rule.hint}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      alignItems: "flex-end",
                      textAlign: "right",
                      padding: "0.15rem 0.25rem 0.15rem 0",
                    }}
                  >
                    <strong className="sg-label-title">{rule.label}</strong>
                    <span className="sg-label-hint" style={{ maxWidth: "16ch" }}>
                      {rule.hint}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* 3x3 Playing Squares */}
            <div className="sg-cells-grid">
              {board.rows.map((rowId, rIndex) => {
                const rowRule = GRID_RULES[rowId];
                return board.cols.map((colId, cIndex) => {
                  const key = cellKey(rIndex, cIndex);
                  const solved = cells[key];
                  const colRule = GRID_RULES[colId];
                  const isMissed = !solved && isFinished;
                  const isHovered = hoveredCell === key && !solved && !isFinished;
                  const hiResArt = solved?.track.artworkUrl
                    ? solved.track.artworkUrl.replace(/100x100bb/i, "400x400bb")
                    : "";

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => openCell(rIndex, cIndex)}
                      onMouseEnter={() => setHoveredCell(key)}
                      onMouseLeave={() => setHoveredCell(null)}
                      disabled={Boolean(solved) || isFinished}
                      aria-label={`${rowRule.label} and ${colRule.label}`}
                      style={{
                        position: "relative",
                        aspectRatio: "1 / 1",
                        padding: 0,
                        border: solved
                          ? "2px solid var(--moss-deep, #0f5b3f)"
                          : isMissed
                            ? "1.5px dashed rgba(0, 0, 0, 0.22)"
                            : isHovered
                              ? "2px solid var(--moss-deep, #0f5b3f)"
                              : "1.5px solid rgba(15, 91, 63, 0.28)",
                        background: solved
                          ? "#111"
                          : isMissed
                            ? "rgba(0, 0, 0, 0.04)"
                            : isHovered
                              ? "rgba(15, 91, 63, 0.06)"
                              : "#fff",
                        color: solved ? "#fff" : "#111",
                        cursor: solved || isFinished ? "default" : "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        overflow: "hidden",
                        transform: isHovered ? "translateY(-2px)" : "none",
                        boxShadow: isHovered
                          ? "0 6px 14px rgba(15, 91, 63, 0.14)"
                          : solved
                            ? "0 3px 10px rgba(0, 0, 0, 0.15)"
                            : "none",
                        transition: "transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease, background 0.15s ease",
                      }}
                    >
                      {solved ? (
                        <>
                          {hiResArt ? (
                            <img
                              src={hiResArt}
                              alt=""
                              style={{
                                position: "absolute",
                                inset: 0,
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                              }}
                            />
                          ) : null}
                          <div
                            style={{
                              position: "absolute",
                              inset: 0,
                              background:
                                "linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.42) 52%, rgba(0,0,0,0.08) 100%)",
                            }}
                          />
                          <span
                            className="sg-cell-check"
                            aria-hidden="true"
                            style={{
                              position: "absolute",
                              top: "0.4rem",
                              right: "0.4rem",
                              width: "20px",
                              height: "20px",
                              borderRadius: "999px",
                              background: "var(--moss-deep, #0f5b3f)",
                              color: "#f7f4ee",
                              fontSize: "0.68rem",
                              fontWeight: 700,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              boxShadow: "0 1px 4px rgba(0,0,0,0.35)",
                            }}
                          >
                            ✓
                          </span>
                          <span
                            className="sg-cell-overlay"
                            style={{
                              position: "absolute",
                              left: 0,
                              right: 0,
                              bottom: 0,
                              padding: "0.55rem 0.6rem",
                              textAlign: "left",
                              display: "flex",
                              flexDirection: "column",
                              gap: "0.1rem",
                            }}
                          >
                            <strong
                              className="sg-cell-title"
                              style={{
                                fontSize: "0.86rem",
                                fontWeight: 700,
                                lineHeight: 1.15,
                                color: "#fff",
                                display: "-webkit-box",
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden",
                              }}
                            >
                              {solved.track.title}
                            </strong>
                            <span
                              className="sg-cell-artist"
                              style={{
                                fontSize: "0.72rem",
                                color: "rgba(255,255,255,0.88)",
                                lineHeight: 1.15,
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                              }}
                            >
                              {solved.track.artist}
                            </span>
                          </span>
                        </>
                      ) : (
                        <span
                          className={isMissed ? "sg-missed-text" : "sg-guess-text"}
                          style={{
                            fontFamily: "var(--font-mono)",
                            fontSize: "0.72rem",
                            fontWeight: 600,
                            letterSpacing: "0.08em",
                            color: isMissed ? "rgba(0,0,0,0.35)" : "var(--moss-deep, #0f5b3f)",
                            textTransform: "uppercase",
                          }}
                        />
                      )}
                    </button>
                  );
                });
              })}
            </div>
          </div>

          {/* Inline feedback when a guess misses */}
          {feedback && !activeCell ? (
            <p
              style={{
                marginTop: "1.15rem",
                marginBottom: 0,
                padding: "0.75rem 1rem",
                borderLeft: "4px solid #8a2c2c",
                background: "#fff",
                fontFamily: "var(--font-mono)",
                fontSize: "0.78rem",
                lineHeight: 1.45,
                color: "#6b1f1f",
              }}
            >
              {feedback}
            </p>
          ) : null}

          {/* End-of-game summary bar */}
          {isFinished ? (
            <>
              <div
                style={{
                  marginTop: "1.25rem",
                  padding: "0.9rem 1.1rem",
                  background: "#fff",
                  border: "1px solid rgba(15, 91, 63, 0.25)",
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "0.75rem",
                }}
              >
                <div>
                  <strong style={{ fontSize: "0.96rem", color: "#111" }}>
                    {solvedCount === 9
                      ? "Clean sweep. 9 for 9."
                      : `Finished with ${solvedCount} of 9.`}
                  </strong>
                  {stats.plays > 0 && stats.average !== null ? (
                    <span
                      style={{
                        display: "block",
                        fontFamily: "var(--font-mono)",
                        fontSize: "0.72rem",
                        opacity: 0.72,
                        marginTop: "0.15rem",
                      }}
                    >
                      Community average: {stats.average.toFixed(1)}/9 across {stats.plays}{" "}
                      {stats.plays === 1 ? "play" : "plays"}
                    </span>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => void shareResult()}
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.72rem",
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    padding: "0.55rem 1.1rem",
                    border: 0,
                    background: "var(--moss-deep, #0f5b3f)",
                    color: "#f7f4ee",
                    cursor: "pointer",
                  }}
                >
                  {copied ? "Copied to clipboard!" : "Copy share card"}
                </button>
              </div>

              {board.recap?.imageUrl ? (
                <details
                  style={{
                    marginTop: "1rem",
                    border: "1.5px solid var(--moss-deep, #0f5b3f)",
                    background: "#fff",
                  }}
                >
                  <summary
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      alignItems: "center",
                      gap: "0.65rem",
                      padding: "0.75rem 1rem",
                      background: "var(--forest, #0c1a16)",
                      color: "#f7f4ee",
                      fontFamily: "var(--font-mono)",
                      fontSize: "0.74rem",
                      fontWeight: 600,
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                      cursor: "pointer",
                      listStyle: "none",
                    }}
                  >
                    <span
                      style={{
                        display: "inline-block",
                        padding: "0.16rem 0.42rem",
                        background: "var(--moss, #059669)",
                        color: "#fff",
                        fontSize: "0.62rem",
                        letterSpacing: "0.1em",
                      }}
                    >
                      Editor&apos;s Picks
                    </span>
                    <span>See how we solved it</span>
                  </summary>
                  <div style={{ padding: "1rem 1.1rem", borderTop: "1px solid var(--line)" }}>
                    {board.recap.note ? (
                      <p style={{ margin: "0 0 0.85rem", fontSize: "0.95rem", lineHeight: 1.5 }}>
                        {board.recap.note}
                      </p>
                    ) : null}
                    <img
                      src={board.recap.imageUrl}
                      alt={`Completed 9/9 board for ${board.title}`}
                      style={{ width: "100%", height: "auto", display: "block", border: "1px solid var(--line)" }}
                    />
                  </div>
                </details>
              ) : null}
            </>
          ) : null}
        </div>
      </div>

      {/* How to play strip */}
      <div className="sg-howto">
        <p
          style={{
            margin: 0,
            fontFamily: "var(--font-mono)",
            fontSize: "0.68rem",
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "var(--moss-deep, #0f5b3f)",
          }}
        >
          How to play
        </p>
        <div className="sg-howto-grid">
          <p style={{ margin: 0, fontSize: "0.82rem", lineHeight: 1.45, opacity: 0.85 }}>
            <strong>Match both clues.</strong> Every song you pick has to satisfy the row and column rules for that square.
          </p>
          <p style={{ margin: 0, fontSize: "0.82rem", lineHeight: 1.45, opacity: 0.85 }}>
            <strong>Nine guesses, no repeats.</strong> Once you use a track on the board, it cannot be picked again for another square.
          </p>
          <p style={{ margin: 0, fontSize: "0.82rem", lineHeight: 1.45, opacity: 0.85 }}>
            <strong>Checked via iTunes.</strong> Release years, track lengths, and genres reflect the specific edition shown in search.
          </p>
        </div>
      </div>

      <GameLeaderboard
        game="shuffle-grid"
        score={solvedCount}
        streak={isFinished ? accuracy : 0}
        scoreLabel="Solved"
        streakLabel="Accuracy"
        streakSuffix="%"
        canSubmit={isFinished && solvedCount > 0}
        autoSubmit={true}
      />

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
            background: "rgba(0, 0, 0, 0.6)",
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
              maxWidth: "500px",
              background: "#f7f4ee",
              color: "#1a1a1a",
              border: "2px solid var(--moss-deep, #0f5b3f)",
              boxShadow: "8px 8px 0 rgba(0, 0, 0, 0.25)",
              padding: "1.25rem",
              display: "flex",
              flexDirection: "column",
              gap: "0.85rem",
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
                <p style={{ margin: "0.15rem 0 0", fontWeight: 700, fontSize: "1.05rem" }}>
                  {GRID_RULES[board.rows[activeCell.row]].label} ×{" "}
                  {GRID_RULES[board.cols[activeCell.col]].label}
                </p>
                <p style={{ margin: "0.2rem 0 0", fontFamily: "var(--font-mono)", fontSize: "0.68rem", opacity: 0.72 }}>
                  {GRID_RULES[board.rows[activeCell.row]].hint} ·{" "}
                  {GRID_RULES[board.cols[activeCell.col]].hint}
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.7rem",
                  textTransform: "uppercase",
                  padding: "0.3rem 0.6rem",
                  border: "1px solid var(--line)",
                  background: "#fff",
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
                padding: "0.65rem 0.8rem",
                fontFamily: "var(--font-mono)",
                fontSize: "0.88rem",
                border: "1.5px solid var(--moss-deep, #0f5b3f)",
                background: "#fff",
                color: "#111",
              }}
            />

            {feedback ? (
              <p
                style={{
                  margin: 0,
                  padding: "0.5rem 0.7rem",
                  borderLeft: "3px solid #8a2c2c",
                  background: "rgba(138, 44, 44, 0.08)",
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.74rem",
                  color: "#6b1f1f",
                }}
              >
                {feedback}
              </p>
            ) : null}

            <div style={{ overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.45rem" }}>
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
                        gap: "0.75rem",
                        textAlign: "left",
                        padding: "0.5rem 0.65rem",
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
                          style={{ width: "42px", height: "42px", objectFit: "cover", flexShrink: 0 }}
                        />
                      ) : null}
                      <span style={{ minWidth: 0, flex: 1 }}>
                        <strong style={{ display: "block", fontSize: "0.88rem", lineHeight: 1.2 }}>
                          {track.title}
                        </strong>
                        <span style={{ display: "block", fontSize: "0.76rem", opacity: 0.75 }}>
                          {track.artist} · {track.year || "Unknown"} · {formatDuration(track.durationMs)}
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
