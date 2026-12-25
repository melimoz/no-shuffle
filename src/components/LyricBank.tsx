"use client";

import { useId, useRef, useState } from "react";
import { LyricStrip } from "./LyricStrip";
import { cleanListenUrl, type Lyric, type LyricInput } from "@/lib/lyric-types";

const MAX_LYRIC_LENGTH = 600;

const BLANK: LyricInput = {
  lyric: "",
  artist: "",
  song: "",
  year: "2026",
  listenUrl: "",
  pinned: false,
  active: true,
};

function draftFrom(entry: Lyric): LyricInput {
  return {
    lyric: entry.lyric,
    artist: entry.artist,
    song: entry.song,
    year: entry.year || "2026",
    listenUrl: entry.listenUrl,
    pinned: entry.pinned,
    active: entry.active,
  };
}

function previewEntry(draft: LyricInput): Lyric | null {
  if (!draft.lyric.trim()) return null;
  return {
    id: "preview",
    lyric: draft.lyric.trim(),
    artist: draft.artist.trim() || "Artist",
    song: draft.song.trim() || "Song",
    year: draft.year.trim(),
    listenUrl: cleanListenUrl(draft.listenUrl) || "",
    pinned: draft.pinned,
    active: draft.active,
    createdAt: "",
    updatedAt: "",
  };
}

export function LyricBank({ lyrics, onChange }: { lyrics: Lyric[]; onChange: (lyrics: Lyric[]) => void }) {
  const [draft, setDraft] = useState<LyricInput>(BLANK);
  const [editing, setEditing] = useState("");
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);
  const draftRef = useRef(draft);
  const editingRef = useRef(editing);
  const lyricId = useId();
  const artistId = useId();
  const songId = useId();
  const yearId = useId();
  const listenId = useId();

  function commitDraft(next: LyricInput) {
    draftRef.current = next;
    setDraft(next);
  }

  function setEditingId(id: string) {
    editingRef.current = id;
    setEditing(id);
  }

  function setField<K extends keyof LyricInput>(field: K, value: LyricInput[K]) {
    commitDraft({ ...draftRef.current, [field]: value });
  }

  async function send(method: string, body: unknown) {
    setPending(true);
    setStatus("");
    const response = await fetch("/api/studio/lyrics", {
      method,
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const payload = (await response.json().catch(() => null)) as { error?: string; lyrics?: Lyric[] } | null;
    setPending(false);
    if (!response.ok || !payload?.lyrics) {
      setStatus(payload?.error ?? "Couldn’t save that line.");
      return false;
    }
    onChange(payload.lyrics);
    return true;
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const current = draftRef.current;
    const id = editingRef.current;
    const ok = await send(id ? "PATCH" : "POST", id ? { id, ...current } : current);
    if (!ok) return;
    commitDraft(BLANK);
    setEditingId("");
    setStatus(id ? "Updated." : "Saved. The homepage can use it.");
  }

  async function patch(entry: Lyric, next: Partial<LyricInput>) {
    const ok = await send("PATCH", { id: entry.id, ...draftFrom(entry), ...next });
    if (ok && editingRef.current === entry.id) commitDraft({ ...draftRef.current, ...next });
  }

  return (
    <div className="lyric-bank">
      <p className="kicker">Lyric bank</p>
      <h1>Lines for the homepage</h1>
      <p className="hint">
        Active lines rotate once a day on Pacific time. Pin one when it should hold the strip for today. Hidden lines stay
        in the bank and skip the rotation.
      </p>
      <LyricStrip entry={previewEntry(draft)} preview />
      <form className="lyric-form" onSubmit={(event) => void save(event)}>
        <div className="studio-field">
          <label htmlFor={lyricId}>Lyric</label>
          <textarea
            id={lyricId}
            value={draft.lyric}
            rows={6}
            maxLength={MAX_LYRIC_LENGTH}
            required
            onChange={(event) => setField("lyric", event.target.value)}
          />
          <p className="hint" style={{ marginTop: "0.25rem", textAlign: "right" }}>
            {draft.lyric.length} / {MAX_LYRIC_LENGTH}
          </p>
        </div>
        <div className="studio-field">
          <label htmlFor={artistId}>Artist</label>
          <input id={artistId} value={draft.artist} maxLength={80} required onChange={(event) => setField("artist", event.target.value)} />
        </div>
        <div className="studio-field">
          <label htmlFor={songId}>Song</label>
          <input id={songId} value={draft.song} maxLength={120} required onChange={(event) => setField("song", event.target.value)} />
        </div>
        <div className="studio-field">
          <label htmlFor={yearId}>Year</label>
          <input id={yearId} value={draft.year} maxLength={4} inputMode="numeric" onChange={(event) => setField("year", event.target.value)} />
        </div>
        <div className="studio-field">
          <label htmlFor={listenId}>Listen link</label>
          <input
            id={listenId}
            value={draft.listenUrl}
            maxLength={400}
            placeholder="https://open.spotify.com/…"
            onChange={(event) => setField("listenUrl", event.target.value)}
          />
        </div>
        <div className="lyric-checks">
          <button type="button" aria-pressed={draft.active} className={draft.active ? "is-on" : ""} onClick={() => setField("active", !draft.active)}>
            {draft.active ? "Active" : "Hidden"}
          </button>
          <button type="button" aria-pressed={draft.pinned} className={draft.pinned ? "is-on" : ""} onClick={() => setField("pinned", !draft.pinned)}>
            {draft.pinned ? "Pinned for today" : "Pin for today"}
          </button>
        </div>
        <div className="studio-actions">
          <button className="solid" type="submit" disabled={pending}>
            {pending ? "Saving" : editing ? "Save changes" : "Add line"}
          </button>
          {editing ? (
            <button
              type="button"
              onClick={() => {
                setEditingId("");
                commitDraft(BLANK);
                setStatus("");
              }}
            >
              Cancel edit
            </button>
          ) : null}
        </div>
        {status ? <p className="studio-status">{status}</p> : null}
      </form>
      {lyrics.length ? (
        <ul className="lyric-rows">
          {[...lyrics].reverse().map((entry) => (
            <li key={entry.id} className={entry.active ? "lyric-row" : "lyric-row is-off"}>
              <p>{entry.lyric}</p>
              <p className="byline">
                {entry.artist} - {entry.song}
                {entry.year ? ` (${entry.year})` : ""}
                {entry.pinned ? " · pinned" : ""}
                {entry.active ? "" : " · hidden"}
              </p>
              <div className="lyric-row-actions">
                <button type="button" onClick={() => { setEditingId(entry.id); commitDraft(draftFrom(entry)); setStatus(""); }}>
                  Edit
                </button>
                <button type="button" aria-pressed={entry.pinned} onClick={() => void patch(entry, { pinned: !entry.pinned })}>
                  {entry.pinned ? "Unpin" : "Pin"}
                </button>
                <button type="button" aria-pressed={entry.active} onClick={() => void patch(entry, { active: !entry.active })}>
                  {entry.active ? "Hide" : "Show"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!window.confirm("Delete this line?")) return;
                    void send("DELETE", { id: entry.id }).then((ok) => {
                      if (!ok) return;
                      if (editingRef.current === entry.id) {
                        setEditingId("");
                        commitDraft(BLANK);
                      }
                      setStatus("Deleted.");
                    });
                  }}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="hint">No lines yet. The homepage strip is waiting.</p>
      )}
    </div>
  );
}
