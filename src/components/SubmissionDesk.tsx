"use client";

import { useState } from "react";
import { formatCommentWhen } from "@/lib/comment-types";
import type { GuestMix, Nomination } from "@/lib/submission-types";

export function SubmissionDesk({
  nominations: initialNominations,
  mixes: initialMixes,
}: {
  nominations: Nomination[];
  mixes: GuestMix[];
}) {
  const [nominations, setNominations] = useState(initialNominations);
  const [mixes, setMixes] = useState(initialMixes);
  const [note, setNote] = useState("");
  const [pending, setPending] = useState("");

  async function act(kind: "mix" | "nomination", id: string, action: string) {
    setPending(`${kind}:${id}:${action}`);
    setNote("");
    const response = await fetch("/api/studio/submissions", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ kind, id, action }),
    });
    const body = (await response.json().catch(() => null)) as {
      nominations?: Nomination[];
      mixes?: GuestMix[];
      error?: string;
    } | null;
    setPending("");
    if (!response.ok || !body?.nominations || !body.mixes) {
      setNote(body?.error ?? "Couldn’t update that.");
      return;
    }
    setNominations(body.nominations);
    setMixes(body.mixes);
  }

  const waiting = mixes.filter((item) => item.status === "pending");
  const posted = mixes.filter((item) => item.status === "approved");

  return (
    <div className="submission-desk">
      <section className="comment-mod">
        <h2>Full Mix Submissions</h2>
        {note ? <p className="studio-status">{note}</p> : null}
        <h3>Pending</h3>
        <MixList items={waiting} empty="None waiting." pending={pending} onAct={act} />
        <h3>Approved</h3>
        <MixList items={posted} empty="None posted." pending={pending} onAct={act} />
      </section>
      <section className="comment-mod">
        <h2>Song Nominations</h2>
        {nominations.length ? (
          <ul>
            {nominations.map((item) => (
              <li key={item.id}>
                <p className="comment-meta">
                  <strong>
                    {item.artist} - {item.title}
                  </strong>
                  <span>{item.playlistLabel}</span>
                  <span>
                    {item.cosigns} {item.cosigns === 1 ? "cosign" : "cosigns"}
                  </span>
                  {item.added ? <span className="added-stamp">Added</span> : null}
                </p>
                <p className="nom-credit">{item.name}</p>
                <p className="comment-body">{item.note}</p>
                <div className="desk-actions">
                  <button
                    type="button"
                    className={item.added ? undefined : "solid"}
                    disabled={pending.startsWith(`nomination:${item.id}`)}
                    onClick={() => void act("nomination", item.id, item.added ? "unmark" : "added")}
                  >
                    {item.added ? "Unmark Added" : "Mark Added"}
                  </button>
                  <button type="button" disabled={pending.startsWith(`nomination:${item.id}`)} onClick={() => void act("nomination", item.id, "delete")}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p>No song nominations yet.</p>
        )}
      </section>
    </div>
  );
}

function MixList({
  items,
  empty,
  pending,
  onAct,
}: {
  items: GuestMix[];
  empty: string;
  pending: string;
  onAct: (kind: "mix", id: string, action: string) => void;
}) {
  if (!items.length) return <p>{empty}</p>;
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>
          <p className="comment-meta">
            <strong>{item.title}</strong>
            <time dateTime={item.createdAt}>{formatCommentWhen(item.createdAt)}</time>
          </p>
          <p className="nom-credit">Curated by {item.name}</p>
          <p>
            <a href={item.spotifyUrl} target="_blank" rel="noopener noreferrer">
              Open in Spotify
            </a>
          </p>
          <p className="comment-body">{item.pitch}</p>
          <div className="desk-actions">
            {item.status === "pending" ? (
              <button type="button" className="solid" disabled={pending.startsWith(`mix:${item.id}`)} onClick={() => onAct("mix", item.id, "approve")}>
                Approve & Publish
              </button>
            ) : (
              <button type="button" disabled={pending.startsWith(`mix:${item.id}`)} onClick={() => onAct("mix", item.id, "unpublish")}>
                Unpublish
              </button>
            )}
            <button type="button" disabled={pending.startsWith(`mix:${item.id}`)} onClick={() => onAct("mix", item.id, "delete")}>
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
