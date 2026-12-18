"use client";

import { useEffect, useId, useState } from "react";
import { VERDICT_CLASS } from "@/components/Rating";
import { formatCommentWhen, type ReaderComment } from "@/lib/comment-types";
import type { Verdict } from "@/lib/verdicts";

export function CommentThread({
  target,
  verdicts = null,
}: {
  target: string;
  verdicts?: Verdict[] | null;
}) {
  const nameId = useId();
  const bodyId = useId();
  const verdictId = useId();
  const [comments, setComments] = useState<ReaderComment[]>([]);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [verdict, setVerdict] = useState("");
  const [company, setCompany] = useState("");
  const [note, setNote] = useState("");
  const [tone, setTone] = useState<"ok" | "error">("ok");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let cancel = false;
    fetch(`/api/comments?target=${encodeURIComponent(target)}`)
      .then((response) => response.json())
      .then((body: { comments?: ReaderComment[] }) => {
        if (!cancel && Array.isArray(body.comments)) setComments(body.comments);
      })
      .catch(() => undefined);
    return () => {
      cancel = true;
    };
  }, [target]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setNote("");
    const response = await fetch("/api/comments", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ target, name, body: text, verdict: verdicts ? verdict : "", company }),
    });
    const body = (await response.json().catch(() => null)) as { error?: string; comments?: ReaderComment[] } | null;
    setPending(false);
    if (!response.ok || !body?.comments) {
      setTone("error");
      setNote(body?.error ?? "Couldn’t post that.");
      return;
    }
    setComments(body.comments);
    setName("");
    setText("");
    setVerdict("");
    setCompany("");
    setTone("ok");
    setNote("Posted.");
  }

  const counts = new Map<string, number>();
  for (const comment of comments) {
    if (!comment.verdict) continue;
    counts.set(comment.verdict, (counts.get(comment.verdict) ?? 0) + 1);
  }
  const order = verdicts ?? [];
  const tally = order.filter((item) => counts.get(item)).map((item) => `${counts.get(item)} ${item}`);

  return (
    <section className="comments" aria-labelledby={`comments-${target}`}>
      <h2 id={`comments-${target}`}>Reader comments</h2>
      {tally.length ? (
        <p className="reader-tally">
          <span>Reader verdicts</span>
          {tally.join(" · ")}
        </p>
      ) : null}
      {comments.length ? (
        <ol className="comment-list">
          {comments.map((comment) => (
            <li key={comment.id}>
              <p className="comment-meta">
                <strong>{comment.name}</strong>
                {comment.verdict ? (
                  <span className="reader-pill">
                    <span className={`verdict ${VERDICT_CLASS[comment.verdict]}`}>{comment.verdict}</span>
                    <span className="reader-mark">Reader</span>
                  </span>
                ) : null}
                <time dateTime={comment.createdAt}>{formatCommentWhen(comment.createdAt)}</time>
              </p>
              <p className="comment-body">{comment.body}</p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="comment-empty">No comments yet.</p>
      )}
      <form className="comment-form" onSubmit={(event) => void submit(event)}>
        <div className="comment-field">
          <label htmlFor={nameId}>Name</label>
          <input id={nameId} name="name" required maxLength={60} autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} />
        </div>
        <div className="comment-field">
          <label htmlFor={bodyId}>Comment</label>
          <textarea id={bodyId} name="comment" required maxLength={1500} rows={5} value={text} onChange={(event) => setText(event.target.value)} />
        </div>
        {verdicts ? (
          <div className="comment-field">
            <label htmlFor={verdictId}>Your verdict (optional)</label>
            <select id={verdictId} value={verdict} onChange={(event) => setVerdict(event.target.value)}>
              <option value="">No verdict</option>
              {verdicts.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        ) : null}
        <div className="hp" aria-hidden="true">
          <label>
            Company
            <input name="company" tabIndex={-1} autoComplete="off" value={company} onChange={(event) => setCompany(event.target.value)} />
          </label>
        </div>
        <button className="solid" type="submit" disabled={pending}>
          {pending ? "Posting" : "Post comment"}
        </button>
        {note ? (
          <p className={tone === "error" ? "comment-note is-error" : "comment-note"} role="status">
            {note}
          </p>
        ) : null}
      </form>
    </section>
  );
}
