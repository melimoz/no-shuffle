"use client";

import { useMemo, useState } from "react";
import { SpotifyEmbed } from "./SpotifyEmbed";

export type MonthlyMix = {
  year: number;
  month: number;
  label: string;
  id: string;
  note?: string;
};

export function MonthlyMixes({ mixes }: { mixes: MonthlyMix[] }) {
  const years = useMemo(
    () => Array.from(new Set(mixes.map((mix) => String(mix.year)))).sort(),
    [mixes],
  );
  const [year, setYear] = useState("all");
  const [openId, setOpenId] = useState<string>(mixes[0]?.id ?? "");

  const visible = useMemo(
    () => (year === "all" ? mixes : mixes.filter((mix) => String(mix.year) === year)),
    [mixes, year],
  );

  return (
    <div className="shelf">
      <p className="hint" style={{ marginBottom: "0.75rem" }}>
        Monthly car CDs turned college iPod mixes. Pick a year or click any month to load its Spotify player.
      </p>
      <div className="filter-row" role="toolbar" aria-label="Filter mixes by year">
        <button type="button" aria-pressed={year === "all"} onClick={() => setYear("all")}>
          All ({mixes.length})
        </button>
        {years.map((item) => (
          <button key={item} type="button" aria-pressed={year === item} onClick={() => setYear(item)}>
            {item}
          </button>
        ))}
      </div>
      <div className="monthly-grid">
        {visible.map((mix) => {
          const isOpen = openId === mix.id;
          return (
            <article key={mix.id} className={isOpen ? "monthly-card is-open" : "monthly-card"}>
              <button
                type="button"
                className="monthly-head"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? "" : mix.id)}
              >
                <span className="monthly-year">{mix.year}</span>
                <strong>{mix.label}</strong>
                <span className="monthly-action">{isOpen ? "Hide" : "Play"}</span>
              </button>
              {mix.note ? <p className="monthly-note">{mix.note}</p> : null}
              {isOpen ? (
                <div className="monthly-player">
                  <SpotifyEmbed
                    title={`${mix.label} on Spotify`}
                    src={`https://open.spotify.com/embed/playlist/${mix.id}`}
                    eager
                    height={352}
                  />
                  <p className="monthly-link">
                    <a
                      href={`https://open.spotify.com/playlist/${mix.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Open in Spotify
                    </a>
                  </p>
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
    </div>
  );
}
