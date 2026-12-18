"use client";

import { useId, useState } from "react";
import { BACKUP_TABLES, type BackupCounts } from "@/lib/backup-format";

const LABELS: Record<(typeof BACKUP_TABLES)[number], string> = {
  studio_docs: "studio_docs",
  lyrics: "lyrics",
  subscribers: "subscribers",
  comments: "comments",
  nominations: "nominations",
  nomination_cosigns: "nomination_cosigns",
  guest_mixes: "guest_mixes",
  votes: "votes",
  site_media: "site_media",
};

function summary(counts: BackupCounts) {
  return BACKUP_TABLES.map((table) => `${LABELS[table]} ${counts[table]}`).join(", ");
}

export function BackupDesk() {
  const headingId = useId();
  const fileId = useId();
  const [file, setFile] = useState<File | null>(null);
  const [pending, setPending] = useState<"down" | "up" | null>(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  async function download() {
    setPending("down");
    setError("");
    setStatus("");
    const response = await fetch("/api/studio/backup");
    if (!response.ok) {
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      setError(body?.error ?? "Couldn’t download the backup.");
      setPending(null);
      return;
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "no-shuffle-backup.json";
    link.click();
    URL.revokeObjectURL(url);
    setStatus("Downloaded no-shuffle-backup.json.");
    setPending(null);
  }

  async function restore() {
    if (!file || pending) return;
    const confirmed = window.confirm("Replace the saved rows with this backup? The studio sign-in key stays put.");
    if (!confirmed) return;
    setPending("up");
    setError("");
    setStatus("");
    let payload: unknown;
    try {
      payload = JSON.parse(await file.text()) as unknown;
    } catch {
      setError("That file is not JSON.");
      setPending(null);
      return;
    }
    const response = await fetch("/api/studio/backup", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = (await response.json().catch(() => null)) as { error?: string; counts?: BackupCounts } | null;
    setPending(null);
    if (!response.ok || !body?.counts) {
      setError(body?.error ?? "Couldn’t restore that backup.");
      return;
    }
    setStatus(`Restored ${summary(body.counts)}.`);
    setFile(null);
  }

  return (
    <section className="studio-backup" aria-labelledby={headingId}>
      <h2 id={headingId}>Backup & Restore</h2>
      <p className="hint">
        Download every saved row as no-shuffle-backup.json. Restore writes those tables back from the file. The studio sign-in key is not in the file.
      </p>
      <div className="studio-backup-actions">
        <button className="solid" type="button" onClick={() => void download()} disabled={pending !== null}>
          {pending === "down" ? "Downloading" : "Download Full Backup (.json)"}
        </button>
      </div>
      <label htmlFor={fileId}>Restore from Backup (.json)</label>
      <input
        id={fileId}
        type="file"
        accept="application/json,.json"
        onChange={(event) => {
          setFile(event.target.files?.[0] ?? null);
          setError("");
          setStatus("");
        }}
      />
      <div className="studio-backup-actions">
        <button className="solid" type="button" onClick={() => void restore()} disabled={!file || pending !== null}>
          {pending === "up" ? "Restoring" : "Restore from Backup"}
        </button>
      </div>
      {status ? <p className="studio-status">{status}</p> : null}
      {error ? <p className="studio-error">{error}</p> : null}
    </section>
  );
}
