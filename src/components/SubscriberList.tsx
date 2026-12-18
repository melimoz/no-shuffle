"use client";

import { useState } from "react";
import type { Subscriber } from "@/lib/subscriber-types";

function stamp(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso.slice(0, 10);
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function SubscriberList({
  subscribers,
  onChange,
}: {
  subscribers: Subscriber[];
  onChange: (next: Subscriber[]) => void;
}) {
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);
  const count = subscribers.length;

  async function copy() {
    try {
      await navigator.clipboard.writeText(subscribers.map((item) => item.email).join("\n"));
      setNote("Copied.");
    } catch {
      setNote("Couldn’t copy. Select the list instead.");
    }
  }

  function download() {
    const lines = [
      "email,subscribed_at",
      ...subscribers.map((item) => `"${item.email.replace(/"/g, '""')}","${item.createdAt}"`),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "no-shuffle-subscribers.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  async function remove(email: string) {
    setPending(true);
    setNote("");
    const response = await fetch("/api/studio/subscribers", {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const body = (await response.json().catch(() => null)) as { subscribers?: Subscriber[]; error?: string } | null;
    setPending(false);
    if (!response.ok || !body?.subscribers) {
      setNote(body?.error ?? "Couldn’t remove that address.");
      return;
    }
    onChange(body.subscribers);
    setNote("Removed.");
  }

  return (
    <section className="subscriber-list">
      <h2>Subscribers</h2>
      <p>{count === 0 ? "Nobody’s asked for an email yet." : count === 1 ? "1 subscriber" : `${count} subscribers`}</p>
      <div className="studio-actions">
        <button type="button" className="solid" onClick={() => void copy()} disabled={!count}>
          Copy emails
        </button>
        <button type="button" className="solid" onClick={download} disabled={!count}>
          Export CSV
        </button>
      </div>
      {note ? <p className="studio-status">{note}</p> : null}
      {count ? (
        <ul>
          {subscribers.map((item) => (
            <li key={item.email}>
              <span>{item.email}</span>
              <time dateTime={item.createdAt}>{stamp(item.createdAt)}</time>
              <button type="button" onClick={() => void remove(item.email)} disabled={pending}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
