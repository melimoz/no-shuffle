"use client";

import { useEffect, useState } from "react";
import { GRID_RULES, type GridRuleId } from "@/lib/shuffle-grid";
import type { StoredShuffleGrid } from "@/lib/shuffle-grid-db";

const RULE_OPTIONS = Object.values(GRID_RULES);

const EMPTY_FORM = {
  id: "grid-002",
  number: 2,
  title: "Shuffle Grid #2",
  rows: ["decade_1990s", "genre_rock", "over_5_min"] as [GridRuleId, GridRuleId, GridRuleId],
  cols: ["starts_with_the", "contains_number", "is_question"] as [GridRuleId, GridRuleId, GridRuleId],
  active: true,
};

export function ShuffleGridDesk() {
  const [boards, setBoards] = useState<StoredShuffleGrid[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);

  async function loadBoards() {
    setLoading(true);
    try {
      const res = await fetch("/api/shuffle-grid/boards");
      const data = (await res.json()) as { boards?: StoredShuffleGrid[] };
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
  }

  function updateCol(index: 0 | 1 | 2, value: GridRuleId) {
    setForm((prev) => {
      const next: [GridRuleId, GridRuleId, GridRuleId] = [...prev.cols];
      next[index] = value;
      return { ...prev, cols: next };
    });
  }

  function editBoard(board: StoredShuffleGrid) {
    setForm({
      id: board.id,
      number: board.number,
      title: board.title,
      rows: [...board.rows] as [GridRuleId, GridRuleId, GridRuleId],
      cols: [...board.cols] as [GridRuleId, GridRuleId, GridRuleId],
      active: board.active,
    });
    setNote(`Editing ${board.title}`);
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setNote("");
    try {
      const res = await fetch("/api/shuffle-grid/boards", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { boards?: StoredShuffleGrid[]; error?: string };
      if (!res.ok || !data.boards) {
        setNote(data.error ?? "Couldn’t save board.");
        return;
      }
      setBoards(data.boards);
      setNote(`Saved ${form.title}.`);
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
    const data = (await res.json()) as { boards?: StoredShuffleGrid[]; error?: string };
    if (res.ok && data.boards) {
      setBoards(data.boards);
      setNote(action === "activate" ? `Set ${id} live.` : `Deleted ${id}.`);
    } else {
      setNote(data.error ?? "Action failed.");
    }
  }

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
          <label style={{ display: "flex", flexDirection: "column", gap: "0.25rem", flex: "1 1 160px" }}>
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
          <label style={{ display: "flex", flexDirection: "column", gap: "0.25rem", width: "90px" }}>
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
          <label style={{ display: "flex", flexDirection: "column", gap: "0.25rem", flex: "2 1 220px" }}>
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

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "0.75rem" }}>
          <label style={{ display: "flex", alignItems: "center", gap: "0.45rem", fontSize: "0.85rem", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm((p) => ({ ...p, active: e.target.checked }))}
            />
            Make this the live board on /shuffle-grid
          </label>
          <button
            type="submit"
            disabled={saving}
            style={{
              padding: "0.5rem 1rem",
              background: "var(--moss-deep, #0f5b3f)",
              color: "#f7f4ee",
              border: 0,
              fontFamily: "var(--font-mono)",
              fontSize: "0.75rem",
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              cursor: saving ? "default" : "pointer",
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
            {boards.map((board) => (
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
                    ) : null}
                  </strong>
                  <p style={{ margin: "0.2rem 0 0", fontFamily: "var(--font-mono)", fontSize: "0.72rem", opacity: 0.75 }}>
                    {board.id} · {board.plays} plays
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
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
