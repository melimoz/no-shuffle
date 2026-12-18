"use client";

import { useState } from "react";
import { seedVideos, type ShelfVideo } from "@/lib/videos";

type Draft = ShelfVideo;

function blank(shelf: Draft["shelf"]): Draft {
  return { provider: "youtube", id: "", artist: "", title: "", note: "", tag: "", shelf, date: "", source: "" };
}

export function VideoDesk({ initial, custom }: { initial: Draft[]; custom: boolean }) {
  const [rows, setRows] = useState<Draft[]>(initial.length ? initial : seedVideos());
  const [open, setOpen] = useState(0);
  const [status, setStatus] = useState(custom ? "These are the saved videos." : "These are the videos already on the site. Save after you change one.");
  const [pending, setPending] = useState(false);
  const current = rows[open] ?? rows[0];

  function patch(index: number, next: Partial<Draft>) {
    setRows((items) => items.map((item, itemIndex) => (itemIndex === index ? { ...item, ...next } : item)));
  }

  function move(index: number, direction: -1 | 1) {
    const shelf = rows[index]?.shelf;
    const neighbor =
      direction < 0
        ? [...rows.keys()].reverse().find((itemIndex) => itemIndex < index && rows[itemIndex]?.shelf === shelf)
        : rows.findIndex((item, itemIndex) => itemIndex > index && item.shelf === shelf);
    if (neighbor == null || neighbor < 0) return;
    setRows((items) => {
      const copy = [...items];
      const [row] = copy.splice(index, 1);
      copy.splice(neighbor, 0, row);
      return copy;
    });
    setOpen(neighbor);
  }

  function remove(index: number) {
    setRows((items) => items.filter((_, itemIndex) => itemIndex !== index));
    setOpen((value) => Math.max(0, Math.min(value, rows.length - 2)));
  }

  async function save() {
    setPending(true);
    setStatus("");
    const response = await fetch("/api/studio/docs", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: "videos", kind: "videos", slug: "videos", body: { items: rows } }),
    });
    const body = (await response.json().catch(() => null)) as { error?: string; restored?: boolean; items?: Draft[] } | null;
    setPending(false);
    if (!response.ok) {
      setStatus(body?.error ?? "Couldn’t save.");
      return;
    }
    if (body?.restored) {
      setRows(seedVideos());
      setOpen(0);
      setStatus("The list was empty, so the original videos are back.");
      return;
    }
    if (body?.items?.length) setRows(body.items);
    setStatus("Saved. The videos page has it.");
  }

  async function restore() {
    setPending(true);
    setStatus("");
    const response = await fetch("/api/studio/docs", {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: "videos" }),
    });
    setPending(false);
    if (!response.ok) {
      setStatus("Couldn’t restore the original list.");
      return;
    }
    setRows(seedVideos());
    setOpen(0);
    setStatus("The original videos are back.");
  }

  return (
    <div className="video-desk">
      <p className="kicker">Videos</p>
      <h1>Videos</h1>
      <p className="hint">
        Add, edit, reorder, or remove a video. YouTube and Vimeo links both work. A blank list brings the original videos back.
      </p>
      <div className="video-desk-layout">
        <div>
          {(["year", "favorites"] as const).map((shelf) => (
            <section key={shelf}>
              <p className="kicker">{shelf === "year" ? "2026 list" : "Favorites"}</p>
              <ol className="video-desk-list">
                {rows.map((row, index) =>
                  row.shelf === shelf ? (
                    <li key={`${row.provider}-${row.id}-${index}`}>
                      <button type="button" className={index === open ? "is-on" : ""} onClick={() => setOpen(index)}>
                        {row.title || "New video"}
                      </button>
                    </li>
                  ) : null,
                )}
              </ol>
              <button
                type="button"
                onClick={() => {
                  setRows((items) => [...items, blank(shelf)]);
                  setOpen(rows.length);
                }}
              >
                Add a video
              </button>
            </section>
          ))}
        </div>
        {current ? (
          <div className="video-desk-form">
            <label>
              Title
              <input value={current.title} onChange={(event) => patch(open, { title: event.target.value })} />
            </label>
            <label>
              Artist
              <input value={current.artist} onChange={(event) => patch(open, { artist: event.target.value })} />
            </label>
            <label>
              YouTube or Vimeo link
              <input value={current.source} onChange={(event) => patch(open, { source: event.target.value })} placeholder="https:// or a video id" />
            </label>
            <label>
              Shelf
              <select value={current.shelf} onChange={(event) => patch(open, { shelf: event.target.value === "favorites" ? "favorites" : "year" })}>
                <option value="year">2026 list</option>
                <option value="favorites">Favorites</option>
              </select>
            </label>
            <label>
              Date
              <input value={current.date} onChange={(event) => patch(open, { date: event.target.value })} placeholder="YYYY-MM-DD" />
            </label>
            <label>
              Tag
              <input value={current.tag} onChange={(event) => patch(open, { tag: event.target.value })} placeholder="Live Session" />
            </label>
            <label>
              Note
              <textarea rows={5} value={current.note} onChange={(event) => patch(open, { note: event.target.value })} />
            </label>
            <p className="hint">Links in the note: [label](https://url)</p>
            <div className="studio-actions">
              <button type="button" onClick={() => move(open, -1)}>
                Move up
              </button>
              <button type="button" onClick={() => move(open, 1)}>
                Move down
              </button>
              <button type="button" onClick={() => remove(open)}>
                Remove
              </button>
            </div>
          </div>
        ) : (
          <p className="hint">No videos in the list. Save to bring the original ones back.</p>
        )}
      </div>
      <div className="studio-actions">
        <button className="solid" type="button" onClick={() => void save()} disabled={pending}>
          {pending ? "Saving" : "Save videos"}
        </button>
        <button type="button" onClick={() => void restore()} disabled={pending}>
          Restore the original list
        </button>
        {status ? <p className="hint">{status}</p> : null}
      </div>
    </div>
  );
}
