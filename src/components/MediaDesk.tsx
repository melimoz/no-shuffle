"use client";

import { useEffect, useId, useState } from "react";

type MediaItem = {
  id: string;
  src: string;
  updatedAt: string;
  sizeBytes: number;
  slot: "post-photo" | "about-photo" | "author-avatar";
};

function formatBytes(bytes: number) {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

function formatDate(iso: string) {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso.slice(0, 10);
  return parsed.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function MediaDesk() {
  const uploadId = useId();
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [copiedKey, setCopiedKey] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState("");

  async function load() {
    setLoading(true);
    try {
      const response = await fetch("/api/studio/media", { cache: "no-store" });
      const data = (await response.json().catch(() => null)) as { items?: MediaItem[]; error?: string } | null;
      if (!response.ok) {
        setStatus(data?.error ?? "Couldn’t load media library.");
        return;
      }
      setItems(Array.isArray(data?.items) ? data.items : []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function upload(file: File | undefined) {
    if (!file) return;
    if (file.size > 8_000_000) {
      setStatus("That file is too big. Use one under 8 MB.");
      return;
    }
    setBusy(true);
    setStatus("");
    try {
      const form = new FormData();
      form.set("slot", "post-photo");
      form.set("file", file);
      const response = await fetch("/api/studio/media", { method: "POST", body: form });
      const data = (await response.json().catch(() => null)) as { src?: string; error?: string } | null;
      if (!response.ok || !data?.src) {
        setStatus(data?.error ?? "Couldn’t upload that photo.");
        return;
      }
      setStatus(`Uploaded: ${data.src}`);
      await load();
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    setBusy(true);
    setStatus("");
    try {
      const response = await fetch("/api/studio/media", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setStatus(data?.error ?? "Couldn’t delete that image.");
        return;
      }
      setConfirmDeleteId("");
      setItems((prev) => prev.filter((item) => item.id !== id));
      setStatus("Deleted from media library.");
    } finally {
      setBusy(false);
    }
  }

  async function copyText(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((current) => (current === key ? "" : current)), 1800);
    } catch {
      setStatus("Couldn’t copy automatically. Select and copy the URL directly.");
    }
  }

  const origin = typeof window !== "undefined" ? window.location.origin : "https://noshuffle.net";

  return (
    <div className="video-desk">
      <p className="kicker">Media Library</p>
      <h1>Uploaded photos</h1>
      <p className="hint">
        Upload a photo anytime without attaching it to an article. Copy the path, full URL (great for emails), or Markdown snippet to reuse anywhere.
      </p>

      <div className="artist-photo-tools" style={{ marginBottom: "1rem" }}>
        <label className="inline-button" htmlFor={uploadId}>
          {busy ? "Uploading..." : "+ Upload photo"}
        </label>
        <input
          id={uploadId}
          className="site-file"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            void upload(file);
          }}
        />
        <button type="button" className="inline-button" disabled={loading || busy} onClick={() => void load()}>
          Refresh
        </button>
      </div>

      {status ? <p className="studio-status">{status}</p> : null}

      {loading ? (
        <p className="hint">Loading media library...</p>
      ) : items.length === 0 ? (
        <p className="hint">No uploaded photos yet.</p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
            gap: "1rem",
            marginTop: "1rem",
          }}
        >
          {items.map((item) => {
            const fullUrl = `${origin}${item.src}`;
            const markdown = `![Caption](${item.src})`;
            return (
              <div
                key={item.id}
                style={{
                  border: "1px solid rgba(15, 91, 63, 0.2)",
                  background: "rgba(255, 255, 255, 0.72)",
                  padding: "0.75rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.55rem",
                }}
              >
                <a
                  href={item.src}
                  target="_blank"
                  rel="noreferrer"
                  style={{ display: "block", background: "#f2efe9", aspectRatio: "4 / 3", overflow: "hidden" }}
                >
                  <img
                    src={item.src}
                    alt={item.id}
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                </a>
                <div style={{ fontFamily: "var(--mono)", fontSize: "0.68rem", lineHeight: 1.4, opacity: 0.8 }}>
                  <div style={{ wordBreak: "break-all", fontWeight: 700 }}>{item.id}</div>
                  <div>
                    {item.slot === "post-photo" ? "Library upload" : item.slot}
                    {item.sizeBytes ? ` · ${formatBytes(item.sizeBytes)}` : ""}
                  </div>
                  <div>{formatDate(item.updatedAt)}</div>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", marginTop: "auto" }}>
                  <button
                    type="button"
                    className="inline-button"
                    onClick={() => void copyText(item.src, `${item.id}:path`)}
                  >
                    {copiedKey === `${item.id}:path` ? "Copied!" : "Copy path"}
                  </button>
                  <button
                    type="button"
                    className="inline-button"
                    onClick={() => void copyText(fullUrl, `${item.id}:full`)}
                  >
                    {copiedKey === `${item.id}:full` ? "Copied!" : "Copy URL"}
                  </button>
                  <button
                    type="button"
                    className="inline-button"
                    onClick={() => void copyText(markdown, `${item.id}:md`)}
                  >
                    {copiedKey === `${item.id}:md` ? "Copied!" : "Copy MD"}
                  </button>
                  {confirmDeleteId === item.id ? (
                    <>
                      <button
                        type="button"
                        className="inline-button"
                        disabled={busy}
                        onClick={() => void remove(item.id)}
                      >
                        Confirm delete
                      </button>
                      <button
                        type="button"
                        className="inline-button"
                        disabled={busy}
                        onClick={() => setConfirmDeleteId("")}
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="inline-button"
                      disabled={busy}
                      onClick={() => setConfirmDeleteId(item.id)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
