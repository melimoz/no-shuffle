"use client";

import { useState } from "react";
import { seedFavorites, type HouseFavorite } from "@/lib/favorites";

export type FavoriteReviewOption = {
  slug: string;
  title: string;
  artist: string;
  work: string;
  spotifyUrl: string;
  cover: string;
};

function blankFavorite(): HouseFavorite {
  return { title: "", artist: "", note: "", href: "", spotifyUrl: "", cover: "" };
}

export function FavoritesDesk({
  initial,
  custom,
  reviews,
  onSaved,
}: {
  initial: HouseFavorite[];
  custom: boolean;
  reviews: FavoriteReviewOption[];
  onSaved?: (items: HouseFavorite[], custom: boolean) => void;
}) {
  const [rows, setRows] = useState<HouseFavorite[]>(initial.length ? initial : seedFavorites());
  const [open, setOpen] = useState(0);
  const [status, setStatus] = useState(
    custom
      ? "These are your saved House favorites."
      : "These are the House favorites already on the homepage. Save after you change one.",
  );
  const [pending, setPending] = useState(false);
  const current = rows[open] ?? rows[0];

  function patch(index: number, next: Partial<HouseFavorite>) {
    setRows((items) => items.map((item, itemIndex) => (itemIndex === index ? { ...item, ...next } : item)));
  }

  function move(index: number, direction: -1 | 1) {
    const neighbor = index + direction;
    if (neighbor < 0 || neighbor >= rows.length) return;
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

  function applyReview(slug: string) {
    const pick = reviews.find((review) => review.slug === slug);
    if (!pick) return;
    patch(open, {
      title: pick.work || pick.title,
      artist: pick.artist,
      href: `/reviews/${pick.slug}`,
      spotifyUrl: pick.spotifyUrl,
      cover: pick.cover,
    });
  }

  async function save() {
    setPending(true);
    setStatus("");
    const response = await fetch("/api/studio/docs", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: "favorites", kind: "favorites", slug: "favorites", body: { items: rows } }),
    });
    const body = (await response.json().catch(() => null)) as {
      error?: string;
      restored?: boolean;
      items?: HouseFavorite[];
    } | null;
    setPending(false);
    if (!response.ok) {
      setStatus(body?.error ?? "Couldn’t save.");
      return;
    }
    if (body?.restored) {
      const defaults = seedFavorites();
      setRows(defaults);
      setOpen(0);
      onSaved?.(defaults, false);
      setStatus("The list was empty, so the original House favorites are back.");
      return;
    }
    if (body?.items?.length) {
      setRows(body.items);
      onSaved?.(body.items, true);
    }
    setStatus("Saved. The homepage has it.");
  }

  async function restore() {
    setPending(true);
    setStatus("");
    const response = await fetch("/api/studio/docs", {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: "favorites" }),
    });
    setPending(false);
    if (!response.ok) {
      setStatus("Couldn’t restore the original list.");
      return;
    }
    const defaults = seedFavorites();
    setRows(defaults);
    setOpen(0);
    onSaved?.(defaults, false);
    setStatus("The original House favorites are back.");
  }

  const matchedReview = current?.href.startsWith("/reviews/")
    ? reviews.find((review) => review.slug === current.href.slice("/reviews/".length).split(/[?#]/)[0])
    : undefined;
  const previewCover = (current?.cover || matchedReview?.cover || "").trim();

  return (
    <div className="video-desk">
      <p className="kicker">Homepage</p>
      <h1>House favorites</h1>
      <p className="hint">
        Add, edit, reorder, or remove the cards in House favorites (up to 12). Pick an existing review or enter any
        song and link. Section heading and link text live in Site Settings.
      </p>
      <div className="video-desk-layout">
        <div>
          <p className="kicker">Cards ({rows.length})</p>
          <ol className="video-desk-list">
            {rows.map((row, index) => (
              <li key={`${row.title}-${row.href}-${index}`}>
                <button type="button" className={index === open ? "is-on" : ""} onClick={() => setOpen(index)}>
                  {String(index + 1).padStart(2, "0")} · {row.title || "New favorite"}
                </button>
              </li>
            ))}
          </ol>
          <button
            type="button"
            disabled={rows.length >= 12}
            onClick={() => {
              setRows((items) => [...items, blankFavorite()]);
              setOpen(rows.length);
            }}
          >
            Add a favorite
          </button>
        </div>
        {current ? (
          <div className="video-desk-form">
            <label>
              Fill from a review (optional)
              <select
                value={matchedReview?.slug ?? ""}
                onChange={(event) => {
                  if (event.target.value) applyReview(event.target.value);
                }}
              >
                <option value="">Choose a review to autofill</option>
                {reviews.map((review) => (
                  <option key={review.slug} value={review.slug}>
                    {review.artist ? `${review.artist} - ${review.work || review.title}` : review.title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Title
              <input value={current.title} onChange={(event) => patch(open, { title: event.target.value })} />
            </label>
            <label>
              Artist
              <input value={current.artist} onChange={(event) => patch(open, { artist: event.target.value })} />
            </label>
            <label>
              Short note
              <textarea
                rows={2}
                value={current.note}
                placeholder="Number one, 2026."
                onChange={(event) => patch(open, { note: event.target.value })}
              />
            </label>
            <label>
              Link
              <input
                value={current.href}
                placeholder="/reviews/dance-with-me or https://..."
                onChange={(event) => patch(open, { href: event.target.value })}
              />
            </label>
            <label>
              Spotify link (optional)
              <input
                value={current.spotifyUrl}
                placeholder="https://open.spotify.com/track/..."
                onChange={(event) => patch(open, { spotifyUrl: event.target.value })}
              />
            </label>
            <label>
              Artwork URL (optional)
              <input
                value={current.cover}
                placeholder="Auto-filled from review or Spotify on save"
                onChange={(event) => patch(open, { cover: event.target.value })}
              />
            </label>
            <p className="hint">Leave artwork blank to pull it from the linked review or Spotify link when you save.</p>
            {/^https:\/\//.test(previewCover) ? <img className="song-cover-preview" src={previewCover} alt="" /> : null}
            <div className="studio-actions">
              <button type="button" onClick={() => move(open, -1)} disabled={open <= 0}>
                Move up
              </button>
              <button type="button" onClick={() => move(open, 1)} disabled={open >= rows.length - 1}>
                Move down
              </button>
              <button type="button" onClick={() => remove(open)}>
                Remove
              </button>
            </div>
          </div>
        ) : (
          <p className="hint">No favorites in the list. Save to bring the original six back.</p>
        )}
      </div>
      <div className="studio-actions">
        <button className="solid" type="button" onClick={() => void save()} disabled={pending}>
          {pending ? "Saving" : "Save house favorites"}
        </button>
        <button type="button" onClick={() => void restore()} disabled={pending}>
          Restore the original list
        </button>
        <a href="/" target="_blank" rel="noreferrer">
          View live
        </a>
        {status ? <p className="hint">{status}</p> : null}
      </div>
    </div>
  );
}
