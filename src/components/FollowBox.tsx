"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { SOCIAL_LINKS } from "@/lib/site";

export function FollowBox({ kicker, heading, blurb }: { kicker: string; heading: string; blurb: string }) {
  const emailId = useId();
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [tone, setTone] = useState<"ok" | "error">("ok");
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setNote("");
    const response = await fetch("/api/subscribe", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const body = (await response.json().catch(() => null)) as { error?: string; status?: string } | null;
    setPending(false);
    if (!response.ok) {
      setTone("error");
      setNote(body?.error ?? "Couldn’t save that just now.");
      return;
    }
    setTone("ok");
    setEmail("");
    setNote(body?.status === "already" ? "You’re already on the list." : "You’re on the list.");
  }

  return (
    <section className="follow" aria-labelledby="follow-heading">
      <p className="kicker">{kicker}</p>
      <h2 id="follow-heading">{heading}</h2>
      <p className="follow-rss">
        {SOCIAL_LINKS.map((link) => (
          <span key={link.href}>
            <a href={link.href} target="_blank" rel="noopener noreferrer">
              {link.label}
            </a>
            <span aria-hidden="true"> · </span>
          </span>
        ))}
        <Link href="/rss.xml">RSS</Link>
      </p>
      <p>{blurb}</p>
      <form onSubmit={(event) => void submit(event)}>
        <div className="follow-field">
          <label htmlFor={emailId}>Email</label>
          <input
            id={emailId}
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            maxLength={254}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <button className="solid" type="submit" disabled={pending}>
          {pending ? "Saving" : "Sign me up"}
        </button>
      </form>
      {note ? (
        <p className={tone === "error" ? "follow-note is-error" : "follow-note"} role="status">
          {note}
        </p>
      ) : null}
    </section>
  );
}
