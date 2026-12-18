"use client";

import { useEffect, useState } from "react";
import type { PollView } from "@/lib/poll-types";

export function PollBoard({ polls, featured }: { polls: PollView[]; featured?: string }) {
  const initial = featured ? polls.filter((poll) => poll.id === featured) : polls;
  const [items, setItems] = useState(initial);
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setArmed(true);
      return;
    }
    const id = requestAnimationFrame(() => setArmed(true));
    return () => cancelAnimationFrame(id);
  }, []);

  async function vote(pollId: string, optionId: string) {
    const current = items.find((poll) => poll.id === pollId);
    if (!current || current.mine === optionId || pending) return;
    setPending(pollId);
    setError("");
    try {
      const response = await fetch("/api/polls/vote", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ pollId, optionId }),
      });
      const payload = (await response.json()) as { polls?: PollView[]; error?: string };
      if (!response.ok || !payload.polls) {
        setError(payload.error ?? "That didn’t save. Try the vote again.");
        return;
      }
      const next = featured ? payload.polls.filter((poll) => poll.id === featured) : payload.polls;
      setItems(next);
      const picked = next.find((poll) => poll.id === pollId)?.options.find((option) => option.id === optionId);
      setNote(picked ? `Voted. ${picked.label} is at ${picked.pct}%.` : "Voted.");
    } catch {
      setError("That didn’t save. Try the vote again.");
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="poll-list">
      {items.map((poll) => (
        <section key={poll.id} className="poll scrap" aria-labelledby={`poll-${poll.id}`}>
          <p className="kicker">{poll.kicker}</p>
          <h2 id={`poll-${poll.id}`}>{poll.question}</h2>
          <p className="dek">{poll.dek}</p>
          <p className="jar">
            {poll.total === 0 ? "No votes yet. Be the first opinion in the jar." : `${poll.total} ${poll.total === 1 ? "vote" : "votes"} in the jar`}
          </p>
          <div className="choices">
            {poll.options.map((option) => {
              const selected = poll.mine === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  className={selected ? "choice is-mine" : "choice"}
                  aria-pressed={selected}
                  disabled={pending === poll.id}
                  onClick={() => vote(poll.id, option.id)}
                >
                  <span className="choice-top">
                    <span>
                      <strong>{option.label}</strong>
                      <em>{option.detail}</em>
                    </span>
                    <span className="pct">{option.pct}%</span>
                  </span>
                  <span
                    className="meter"
                    role="meter"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={option.pct}
                    aria-label={`${option.label}: ${option.votes} ${option.votes === 1 ? "vote" : "votes"}, ${option.pct} percent`}
                  >
                    <span className="meter-fill" style={{ width: armed ? `${option.pct}%` : "0%" }} />
                  </span>
                  <span className="choice-meta">
                    <span>
                      {option.votes} {option.votes === 1 ? "vote" : "votes"}
                    </span>
                    <span>{selected ? "Your vote" : poll.mine ? "Move vote" : "Vote"}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
      <p className="status" role="status">
        {error || note}
      </p>
    </div>
  );
}
