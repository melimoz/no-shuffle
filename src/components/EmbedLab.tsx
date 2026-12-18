"use client";

import { useState, type FormEvent } from "react";
import { parseEmbed, type ParsedEmbed } from "@/lib/embeds";
import { frameHeight } from "./Player";

const SAMPLE = "https://open.spotify.com/playlist/5W7FBFZhnPPD6V8PSS79Lh";

export function EmbedLab() {
  const [value, setValue] = useState(SAMPLE);
  const [result, setResult] = useState<ParsedEmbed | null>(null);
  const [error, setError] = useState("");

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = parseEmbed(value);
    if ("error" in parsed) {
      setResult(null);
      setError(parsed.error);
      return;
    }
    setError("");
    setResult(parsed);
  }

  return (
    <section className="lab scrap" aria-labelledby="embed-lab-title">
      <p className="sticker">Test an embed</p>
      <h2 id="embed-lab-title">Paste a link. See it in the zine.</h2>
      <p>
        Spotify or Apple Music. Tracks, albums, and playlists. The player is built in the browser from the link.
        Nothing gets fetched by the server, and a random website will not sneak into the frame.
      </p>
      <form onSubmit={onSubmit}>
        <label htmlFor="embed-url">Spotify or Apple Music URL</label>
        <div className="lab-row">
          <input
            id="embed-url"
            name="embed-url"
            type="url"
            inputMode="url"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="https://open.spotify.com/playlist/…"
            spellCheck={false}
            autoComplete="off"
          />
          <button type="submit">Test the embed</button>
        </div>
      </form>
      <p className="hint">
        Try the sample, or an Apple one:{" "}
        <button
          type="button"
          className="inline-button"
          onClick={() =>
            setValue("https://music.apple.com/us/playlist/sleater-kinney-essentials/pl.2c686a1a46d74c488672a8b401ae8d70")
          }
        >
          Sleater-Kinney Essentials
        </button>
      </p>
      {error ? (
        <p className="lab-error" role="alert">
          {error}
        </p>
      ) : null}
      {result ? (
        <div className="lab-result">
          <p className="credit">{result.label}</p>
          <div className="bezel">
            <iframe
              key={result.src}
              src={result.src}
              title={result.label}
              height={frameHeight(result.kind, result.service)}
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
          <p>
            <a href={result.open} target="_blank" rel="noopener noreferrer">
              Open this {result.label} in a new tab
            </a>
          </p>
        </div>
      ) : null}
    </section>
  );
}
