"use client";

import { useState } from "react";
import { commentHref, formatCommentWhen, type ReaderComment } from "@/lib/comment-types";

export function CommentModeration({
  comments,
  onChange,
}: {
  comments: ReaderComment[];
  onChange: (next: ReaderComment[]) => void;
}) {
  const [note, setNote] = useState("");
  const [pending, setPending] = useState("");

  async function remove(id: string) {
    setPending(id);
    setNote("");
    const response = await fetch("/api/studio/comments", {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const body = (await response.json().catch(() => null)) as { comments?: ReaderComment[]; error?: string } | null;
    setPending("");
    if (!response.ok || !body?.comments) {
      setNote(body?.error ?? "Couldn’t remove that comment.");
      return;
    }
    onChange(body.comments);
    setNote("Removed.");
  }

  return (
    <section className="comment-mod">
      <h2>Comments</h2>
      <p>{comments.length ? `${comments.length} recent` : "No reader comments yet."}</p>
      {note ? <p className="studio-status">{note}</p> : null}
      {comments.length ? (
        <ul>
          {comments.map((comment) => (
            <li key={comment.id}>
              <p className="comment-meta">
                <a href={commentHref(comment.target)}>{comment.label || comment.target}</a>
                <strong>{comment.name}</strong>
                {comment.verdict ? <span>{comment.verdict}</span> : null}
                <time dateTime={comment.createdAt}>{formatCommentWhen(comment.createdAt)}</time>
              </p>
              <p className="comment-body">{comment.body}</p>
              <button type="button" onClick={() => void remove(comment.id)} disabled={pending === comment.id}>
                {pending === comment.id ? "Removing" : "Delete"}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
