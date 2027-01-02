"use client";

import React, { useEffect, useState } from "react";
import {
  GRID_RULES,
  type GridRuleId,
  type GridTrack,
  type ShuffleGridRecap,
  validateGridCell,
} from "@/lib/shuffle-grid";
import type { StoredShuffleGrid } from "@/lib/shuffle-grid-db";

type BoardWithSchedule = StoredShuffleGrid & {
  publishDate?: string;
  recap?: ShuffleGridRecap;
};

const RULE_OPTIONS = Object.values(GRID_RULES);

const EMPTY_FORM = {
  id: "grid-002",
  number: 2,
  title: "Shuffle Grid #2",
  publishDate: "",
  rows: ["decade_1990s", "genre_rock", "over_5_min"] as [GridRuleId, GridRuleId, GridRuleId],
  cols: ["starts_with_the", "contains_number", "is_question"] as [GridRuleId, GridRuleId, GridRuleId],
  active: true,
  recapImageUrl: "",
  recapNote: "",
};

type ItunesResult = {
  trackId: number;
  trackName: string;
  artistName: string;
  collectionName?: string;
  releaseDate?: string;
  trackTimeMillis?: number;
  primaryGenreName?: string;
  trackExplicitness?: string;
  artworkUrl100?: string;
  trackNumber?: number;
  trackCount?: number;
};

function mapItunesToTrack(item: ItunesResult): GridTrack {
  const year = item.releaseDate ? new Date(item.releaseDate).getUTCFullYear() : 0;
  return {
    id: String(item.trackId),
    title: item.trackName ?? "",
    artist: item.artistName ?? "",
    album: item.collectionName,
    year,
    durationMs: item.trackTimeMillis ?? 0,
    genre: item.primaryGenreName ?? "",
    explicit: item.trackExplicitness === "explicit",
    artworkUrl: item.artworkUrl100 ?? "",
    trackNumber: item.trackNumber,
    trackCount: item.trackCount,
    releaseDate: item.releaseDate,
  };
}

function isFutureDate(dateStr?: string) {
  if (!dateStr) return false;
  const today = new Date().toISOString().slice(0, 10);
  return dateStr > today;
}

export function ShuffleGridDesk() {
  const [boards, setBoards] = useState<BoardWithSchedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingRecap, setUploadingRecap] = useState(false);
  const [note, setNote] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);

  // Live tester state
  const [selectedCell, setSelectedCell] = useState<{ r: number; c: number } | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<GridTrack[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [testMatches, setTestMatches] = useState<Record<string, GridTrack>>({});

  async function loadBoards() {
    setLoading(true);
    try {
      const res = await fetch("/api/shuffle-grid/boards");
      const data = (await res.json()) as { boards?: BoardWithSchedule[] };
      if (data.boards) setBoards(data.boards);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadBoards();
  }, []);

  function updateRow(index: 0 | 1 | 2, value: GridRuleId) {
    setForm((prev) => {
      const next: [GridRuleId, GridRuleId, GridRuleId] = [...prev.rows];
      next[index] = value;
      return { ...prev, rows: next };
    });
    setTestMatches((prev) => {
      const next = { ...prev };
      for (const c of [0, 1, 2]) delete next[`${index}-${c}`];
      return next;
    });
  }

  function updateCol(index: 0 | 1 | 2, value: GridRuleId) {
    setForm((prev) => {
      const next: [GridRuleId, GridRuleId, GridRuleId] = [...prev.cols];
      next[index] = value;
      return { ...prev, cols: next };
    });
    setTestMatches((prev) => {
      const next = { ...prev };
      for (const r of [0, 1, 2]) delete next[`${r}-${index}`];
      return next;
    });
  }

  function editBoard(board: BoardWithSchedule) {
    setForm({
      id: board.id,
      number: board.number,
      title: board.title,
      publishDate: board.publishDate ?? "",
      rows: [...board.rows] as [GridRuleId, GridRuleId, GridRuleId],
      cols: [...board.cols] as [GridRuleId, GridRuleId, GridRuleId],
      active: board.active,
      recapImageUrl: board.recap?.imageUrl ?? "",
      recapNote: board.recap?.note ?? "",
    });
    setTestMatches({});
    setSelectedCell(null);
    setSearchResults([]);
    setNote(`Editing ${board.title}`);
  }

  async function uploadRecapPhoto(file: File | undefined) {
    if (!file) return;
    if (file.size > 8_000_000) {
      setNote("That file is too big. Use one under 8 MB.");
      return;
    }
    setUploadingRecap(true);
    setNote("");
    try {
      const data = new FormData();
      data.set("slot", "post-photo");
      data.set("file", file);
      const res = await fetch("/api/studio/media", { method: "POST", body: data });
      const result = (await res.json().catch(() => null)) as { error?: string; src?: string } | null;
      if (!res.ok || !result?.src) {
        setNote(result?.error ?? "Couldn’t upload screenshot.");
        return;
      }
      setForm((prev) => ({ ...prev, recapImageUrl: result.src ?? "" }));
      setNote("Screenshot uploaded. Click Save board to publish it.");
    } finally {
      setUploadingRecap(false);
    }
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setNote("");
    try {
      const recapImageUrl = form.recapImageUrl.trim();
      const recapNote = form.recapNote.trim();
      const payload = {
        id: form.id,
        number: form.number,
        title: form.title,
        rows: form.rows,
        cols: form.cols,
        active: form.active,
        publishDate: form.publishDate.trim() || undefined,
        recap: recapImageUrl
          ? {
              imageUrl: recapImageUrl,
              note: recapNote || undefined,
            }
          : undefined,
      };
      const res = await fetch("/api/shuffle-grid/boards", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { boards?: BoardWithSchedule[]; error?: string };
      if (!res.ok || !data.boards) {
        setNote(data.error ?? "Couldn’t save board.");
        return;
      }
      setBoards(data.boards);
      setNote(
        payload.publishDate && isFutureDate(payload.publishDate)
          ? `Saved ${form.title} (scheduled for ${payload.publishDate}).`
          : `Saved ${form.title}.`
      );
    } finally {
      setSaving(false);
    }
  }

  async function runAction(action: "activate" | "delete", id: string) {
    setNote("");
    const res = await fetch("/api/shuffle-grid/boards", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action, id }),
    });
    const data = (await res.json()) as { boards?: BoardWithSchedule[]; error?: string };
    if (res.ok && data.boards) {
      setBoards(data.boards);
      setNote(action === "activate" ? `Set ${id} live.` : `Deleted ${id}.`);
    } else {
      setNote(data.error ?? "Action failed.");
    }
  }

  async function handleTestSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    setSearchError("");
    try {
      const res = await fetch(
        `https://itunes.apple.com/search?term=${encodeURIComponent(searchQuery.trim())}&entity=song&limit=8`
      );
      if (!res.ok) throw new Error("iTunes search failed");
      const data = (await res.json()) as { results?: ItunesResult[] };
      setSearchResults((data.results ?? []).map(mapItunesToTrack));
    } catch {
      setSearchError("Could not reach iTunes Search API.");
    } finally {
      setSearching(false);
    }
  }

  const activeRowId = selectedCell ? form.rows[selectedCell.r] : null;
  const activeColId = selectedCell ? form.cols[selectedCell.c] : null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      <form
        onSubmit={(e) => void handleSave(e)}
        style={{
          border: "1px solid var(--line)",
          padding: "1.1rem",
          display: "flex",
          flexDirection: "column",
          gap: "1rem",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
          <label style={{ display: "flex", flexDirection: "column", gap: "0.25rem", flex: "1 1 150px" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem", textTransform: "uppercase" }}>
              Board ID
            </span>
            <input
              value={form.id}
              onChange={(e) => setForm((p) => ({ ...p, id: e.target.value }))}
              required
              placeholder="grid-002"
              style={{ padding: "0.45rem 0.6rem", border: "1px solid var(--line)", fontFamily: "var(--font-mono)", fontSize: "0.82rem" }}
            />
          </label>
          <label style={{ display: "flex", flexDirection: "column", gap: "0.25rem", width: "85px" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem", textTransform: "uppercase" }}>
              Number
            </span>
            <input
              type="number"
              min={1}
              value={form.number}
              onChange={(e) => setForm((p) => ({ ...p, number: Number(e.target.value) || 1 }))}
              required
              style={{ padding: "0.45rem 0.6rem", border: "1px solid var(--line)", fontFamily: "var(--font-mono)", fontSize: "0.82rem" }}
            />
          </label>
          <label style={{ display: "flex", flexDirection: "column", gap: "0.25rem", flex: "2 1 200px" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem", textTransform: "uppercase" }}>
              Title
            </span>
            <input
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              required
              placeholder="Shuffle Grid #2"
              style={{ padding: "0.45rem 0.6rem", border: "1px solid var(--line)", fontSize: "0.9rem" }}
            />
          </label>
          <label style={{ display: "flex", flexDirection: "column", gap: "0.25rem", flex: "1 1 160px" }}>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.7rem", textTransform: "uppercase" }}>
              Publish date (optional)
            </span>
            <input
              type="date"
              value={form.publishDate}
              onChange={(e) => {
                const nextDate = e.target.value;
                setForm((p) => ({
                  ...p,
                  publishDate: nextDate,
                  active: isFutureDate(nextDate) ? false : p.active,
                }));
              }}
              style={{ padding: "0.45rem 0.6rem", border: "1px solid var(--line)", fontFamily: "var(--font-mono)", fontSize: "0.8rem" }}
            />
          </label>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1rem" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <strong style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", textTransform: "uppercase" }}>
              3 Rows (Left side)
            </strong>
            {([0, 1, 2] as const).map((i) => (
              <select
                key={`row-${i}`}
                value={form.rows[i]}
                onChange={(e) => updateRow(i, e.target.value as GridRuleId)}
                style={{ padding: "0.45rem 0.6rem", border: "1px solid var(--line)", fontFamily: "var(--font-mono)", fontSize: "0.8rem" }}
              >
                {RULE_OPTIONS.map((rule) => (
                  <option key={rule.id} value={rule.id}>
                    {rule.label} ({rule.hint})
                  </option>
                ))}
              </select>
            ))}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <strong style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", textTransform: "uppercase" }}>
              3 Columns (Top)
            </strong>
            {([0, 1, 2] as const).map((i) => (
              <select
                key={`col-${i}`}
                value={form.cols[i]}
                onChange={(e) => updateCol(i, e.target.value as GridRuleId)}
                style={{ padding: "0.45rem 0.6rem", border: "1px solid var(--line)", fontFamily: "var(--font-mono)", fontSize: "0.8rem" }}
              >
                {RULE_OPTIONS.map((rule) => (
                  <option key={rule.id} value={rule.id}>
                    {rule.label} ({rule.hint})
                  </option>
                ))}
              </select>
            ))}
          </div>
        </div>

        {/* Optional completed 9/9 board recap shown after the game ends */}
        <div
          style={{
            borderTop: "1px solid var(--line)",
            paddingTop: "0.95rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.65rem",
          }}
        >
          <strong style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", textTransform: "uppercase" }}>
            My 9/9 Board Recap (optional, shown after game ends)
          </strong>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", alignItems: "center" }}>
            <input
              type="text"
              value={form.recapImageUrl}
              onChange={(e) => setForm((p) => ({ ...p, recapImageUrl: e.target.value }))}
              placeholder="Paste screenshot URL or upload below..."
              style={{
                flex: "1 1 240px",
                padding: "0.45rem 0.6rem",
                border: "1px solid var(--line)",
                fontFamily: "var(--font-mono)",
                fontSize: "0.8rem",
              }}
            />
            <label
              htmlFor="sg-recap-upload"
              style={{
                padding: "0.45rem 0.75rem",
                border: "1px solid var(--moss-deep, #0f5b3f)",
                color: "var(--moss-deep, #0f5b3f)",
                fontFamily: "var(--font-mono)",
                fontSize: "0.7rem",
                textTransform: "uppercase",
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              {uploadingRecap ? "Uploading..." : "Upload screenshot"}
            </label>
            <input
              id="sg-recap-upload"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              style={{ display: "none" }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                void uploadRecapPhoto(file);
              }}
            />
            {form.recapImageUrl ? (
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, recapImageUrl: "", recapNote: "" }))}
                style={{
                  padding: "0.45rem 0.65rem",
                  border: "1px solid var(--line)",
                  background: "transparent",
                  color: "#8a2c2c",
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.7rem",
                  textTransform: "uppercase",
                  cursor: "pointer",
                }}
              >
                Clear
              </button>
            ) : null}
          </div>
          {form.recapImageUrl ? (
            <img
              src={form.recapImageUrl}
              alt="Recap preview"
              style={{ maxWidth: "240px", border: "1px solid var(--line)", display: "block" }}
            />
          ) : null}
          <textarea
            rows={2}
            value={form.recapNote}
            onChange={(e) => setForm((p) => ({ ...p, recapNote: e.target.value }))}
            placeholder="Quick note on your toughest square or favorite pull (optional)..."
            style={{
              padding: "0.45rem 0.6rem",
              border: "1px solid var(--line)",
              fontSize: "0.85rem",
              resize: "vertical",
            }}
          />
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "0.75rem" }}>
          <label style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontSize: "0.85rem", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm((p) => ({ ...p, active: e.target.checked }))}
            />
            Make this the live board immediately on /shuffle-grid
          </label>
          <button
            type="submit"
            disabled={saving || uploadingRecap}
            style={{
              padding: "0.5rem 1rem",
              background: "var(--moss-deep, #0f5b3f)",
              color: "#f7f4ee",
              border: 0,
              fontFamily: "var(--font-mono)",
              fontSize: "0.75rem",
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              cursor: saving || uploadingRecap ? "default" : "pointer",
            }}
          >
            {saving ? "Saving..." : "Save board"}
          </button>
        </div>

        {note ? (
          <p style={{ margin: 0, fontFamily: "var(--font-mono)", fontSize: "0.74rem", opacity: 0.8 }}>
            {note}
          </p>
        ) : null}
      </form>

      {/* Live 3x3 Tester */}
      <div
        style={{
          border: "1px solid var(--line)",
          padding: "1.1rem",
          display: "flex",
          flexDirection: "column",
          gap: "1rem",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
          <h3 style={{ fontFamily: "var(--font-mono)", fontSize: "0.76rem", textTransform: "uppercase", letterSpacing: "0.06em", margin: 0 }}>
            Test current grid (click a cell to search iTunes)
          </h3>
          {Object.keys(testMatches).length > 0 ? (
            <button
              type="button"
              onClick={() => setTestMatches({})}
              style={{
                padding: "0.25rem 0.55rem",
                border: "1px solid var(--line)",
                background: "transparent",
                fontFamily: "var(--font-mono)",
                fontSize: "0.68rem",
                textTransform: "uppercase",
                cursor: "pointer",
              }}
            >
              Clear test tracks
            </button>
          ) : null}
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "130px repeat(3, minmax(0, 1fr))",
            gap: "0.5rem",
            alignItems: "stretch",
          }}
        >
          <div />
          {form.cols.map((colId, cIdx) => {
            const rule = GRID_RULES[colId];
            return (
              <div
                key={`test-col-${cIdx}-${colId}`}
                style={{
                  padding: "0.5rem",
                  border: "1px solid var(--line)",
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.7rem",
                  textAlign: "center",
                  fontWeight: 600,
                }}
              >
                {rule ? rule.label : colId}
              </div>
            );
          })}

          {form.rows.map((rowId, rIdx) => {
            const rowRule = GRID_RULES[rowId];
            return (
              <React.Fragment key={`test-row-${rIdx}`}>
                <div
                  style={{
                    padding: "0.5rem",
                    border: "1px solid var(--line)",
                    fontFamily: "var(--font-mono)",
                    fontSize: "0.7rem",
                    display: "flex",
                    alignItems: "center",
                    fontWeight: 600,
                  }}
                >
                  {rowRule ? rowRule.label : rowId}
                </div>

                {form.cols.map((colId, cIdx) => {
                  const cellKey = `${rIdx}-${cIdx}`;
                  const matched = testMatches[cellKey];
                  const isSelected = selectedCell?.r === rIdx && selectedCell?.c === cIdx;
                  return (
                    <button
                      key={cellKey}
                      type="button"
                      onClick={() => {
                        setSelectedCell({ r: rIdx, c: cIdx });
                        setSearchResults([]);
                        setSearchError("");
                      }}
                      style={{
                        minHeight: "64px",
                        padding: "0.5rem",
                        border: isSelected
                          ? "2px solid var(--moss-deep, #0f5b3f)"
                          : "1px solid var(--line)",
                        background: matched ? "rgba(15, 91, 63, 0.12)" : "transparent",
                        color: "inherit",
                        cursor: "pointer",
                        textAlign: "left",
                        fontSize: "0.75rem",
                      }}
                    >
                      {matched ? (
                        <>
                          <div style={{ fontWeight: 600 }}>{matched.title}</div>
                          <div style={{ opacity: 0.75, fontSize: "0.7rem" }}>{matched.artist}</div>
                        </>
                      ) : (
                        <span style={{ opacity: 0.55, fontFamily: "var(--font-mono)", fontSize: "0.68rem" }}>
                          Test cell
                        </span>
                      )}
                    </button>
                  );
                })}
              </React.Fragment>
            );
          })}
        </div>

        {selectedCell && activeRowId && activeColId ? (
          <div style={{ borderTop: "1px solid var(--line)", paddingTop: "0.85rem" }}>
            <p style={{ margin: "0 0 0.5rem", fontFamily: "var(--font-mono)", fontSize: "0.72rem" }}>
              Testing: <strong>{GRID_RULES[activeRowId]?.label ?? activeRowId}</strong> x{" "}
              <strong>{GRID_RULES[activeColId]?.label ?? activeColId}</strong>
            </p>
            <form onSubmit={(e) => void handleTestSearch(e)} style={{ display: "flex", gap: "0.5rem", marginBottom: "0.75rem" }}>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search song or artist..."
                style={{ flex: 1, padding: "0.45rem 0.6rem", border: "1px solid var(--line)", fontSize: "0.85rem" }}
              />
              <button
                type="submit"
                disabled={searching}
                style={{
                  padding: "0.45rem 0.85rem",
                  background: "var(--moss-deep, #0f5b3f)",
                  color: "#f7f4ee",
                  border: 0,
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.72rem",
                  textTransform: "uppercase",
                  cursor: searching ? "default" : "pointer",
                }}
              >
                {searching ? "..." : "Search"}
              </button>
            </form>

            {searchError ? (
              <p style={{ margin: 0, color: "#8a2c2c", fontSize: "0.8rem" }}>{searchError}</p>
            ) : null}

            <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
              {searchResults.map((track) => {
                const check = validateGridCell(track, activeRowId, activeColId);
                return (
                  <div
                    key={track.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "0.75rem",
                      padding: "0.5rem 0.65rem",
                      border: check.valid ? "1px solid var(--moss-deep, #0f5b3f)" : "1px solid var(--line)",
                      background: check.valid ? "rgba(15, 91, 63, 0.08)" : "transparent",
                      fontSize: "0.78rem",
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontWeight: 600 }}>
                        {track.title} ({track.artist})
                      </div>
                      <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.68rem", opacity: 0.72 }}>
                        {track.album} ({track.year}) · Track {track.trackNumber ?? "?"}/{track.trackCount ?? "?"}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexShrink: 0 }}>
                      <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.68rem" }}>
                        R:{check.rowMatch ? "OK" : "X"} C:{check.colMatch ? "OK" : "X"}
                      </span>
                      {check.valid ? (
                        <button
                          type="button"
                          onClick={() =>
                            setTestMatches((prev) => ({
                              ...prev,
                              [`${selectedCell.r}-${selectedCell.c}`]: track,
                            }))
                          }
                          style={{
                            padding: "0.25rem 0.55rem",
                            background: "var(--moss-deep, #0f5b3f)",
                            color: "#f7f4ee",
                            border: 0,
                            fontFamily: "var(--font-mono)",
                            fontSize: "0.68rem",
                            textTransform: "uppercase",
                            cursor: "pointer",
                          }}
                        >
                          Lock
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>

      <div>
        <h3 style={{ fontFamily: "var(--font-mono)", fontSize: "0.76rem", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "0.75rem" }}>
          Saved boards
        </h3>
        {loading ? (
          <p style={{ fontSize: "0.85rem", opacity: 0.7 }}>Loading boards...</p>
        ) : boards.length === 0 ? (
          <p style={{ fontSize: "0.85rem", opacity: 0.7 }}>
            No custom boards saved yet. /shuffle-grid is currently using the starter board (#1).
          </p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
            {boards.map((board) => {
              const scheduled = isFutureDate(board.publishDate);
              return (
                <div
                  key={board.id}
                  style={{
                    border: board.active ? "2px solid var(--moss-deep, #0f5b3f)" : "1px solid var(--line)",
                    padding: "0.85rem 1rem",
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "0.75rem",
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <strong>
                      {board.title}{" "}
                      {board.active ? (
                        <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.65rem", color: "var(--moss-deep, #0f5b3f)", textTransform: "uppercase", marginLeft: "0.35rem" }}>
                          Live
                        </span>
                      ) : scheduled ? (
                        <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.65rem", opacity: 0.75, textTransform: "uppercase", marginLeft: "0.35rem" }}>
                          Scheduled {board.publishDate}
                        </span>
                      ) : null}
                      {board.recap?.imageUrl ? (
                        <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.62rem", opacity: 0.7, textTransform: "uppercase", marginLeft: "0.45rem" }}>
                          · Recap ready
                        </span>
                      ) : null}
                    </strong>
                    <p style={{ margin: "0.2rem 0 0", fontFamily: "var(--font-mono)", fontSize: "0.72rem", opacity: 0.75 }}>
                      {board.id}
                      {board.publishDate && !scheduled ? ` · ${board.publishDate}` : ""} · {board.plays} plays
                      {board.average !== null ? ` · Avg ${board.average.toFixed(1)}/9` : ""}
                    </p>
                  </div>
                  <div style={{ display: "flex", gap: "0.45rem" }}>
                    {!board.active ? (
                      <button
                        type="button"
                        onClick={() => void runAction("activate", board.id)}
                        style={{ padding: "0.35rem 0.65rem", border: "1px solid var(--moss-deep, #0f5b3f)", background: "transparent", color: "var(--moss-deep, #0f5b3f)", fontFamily: "var(--font-mono)", fontSize: "0.7rem", textTransform: "uppercase", cursor: "pointer" }}
                      >
                        Set live
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => editBoard(board)}
                      style={{ padding: "0.35rem 0.65rem", border: "1px solid var(--line)", background: "transparent", color: "inherit", fontFamily: "var(--font-mono)", fontSize: "0.7rem", textTransform: "uppercase", cursor: "pointer" }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void runAction("delete", board.id)}
                      style={{ padding: "0.35rem 0.65rem", border: "1px solid var(--line)", background: "transparent", color: "#8a2c2c", fontFamily: "var(--font-mono)", fontSize: "0.7rem", textTransform: "uppercase", cursor: "pointer" }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
