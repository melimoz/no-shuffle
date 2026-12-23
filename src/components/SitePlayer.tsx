"use client";

import { useEffect, useRef, useState } from "react";

type Track = {
  id: string;
  title: string;
  artist: string;
  youtubeId: string;
};

// Replace these youtubeIds with any tracks you want to test
const TEST_TRACKS: Track[] = [
  { id: "1", title: "Hysteria", artist: "Muse", youtubeId: "3dm_5qWWDV8" },
  { id: "2", title: "Oh Yeah", artist: "The Subways", youtubeId: "B1k_9z6mJ10" },
  { id: "3", title: "Bank Holiday", artist: "Sad13", youtubeId: "aqz-KE-bpKQ" },
];

declare global {
  interface Window {
    YT?: {
      Player: new (
        el: HTMLElement | string,
        opts: {
          height: string | number;
          width: string | number;
          videoId: string;
          playerVars?: Record<string, number | string>;
          events?: {
            onReady?: (e: { target: YTPlayer }) => void;
            onStateChange?: (e: { data: number }) => void;
          };
        },
      ) => YTPlayer;
      PlayerState?: { PLAYING: number; ENDED: number; PAUSED: number };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

type YTPlayer = {
  loadVideoById: (id: string) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  destroy: () => void;
};

function fmt(sec: number) {
  if (!Number.isFinite(sec) || sec <= 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function SitePlayer() {
  const hostRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const track = TEST_TRACKS[index];

  useEffect(() => {
    const mount = () => {
      if (!hostRef.current || playerRef.current || !window.YT?.Player) return;
      playerRef.current = new window.YT.Player(hostRef.current, {
        width: 200,
        height: 200,
        videoId: TEST_TRACKS[0].youtubeId,
        playerVars: { rel: 0, modestbranding: 1, playsinline: 1 },
        events: {
          onReady: () => setReady(true),
          onStateChange: (e) => {
            const state = window.YT?.PlayerState;
            if (!state) return;
            if (e.data === state.PLAYING) setPlaying(true);
            else if (e.data === state.PAUSED) setPlaying(false);
            else if (e.data === state.ENDED) {
              setIndex((i) => (i + 1) % TEST_TRACKS.length);
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      mount();
    } else {
      const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
      if (!existing) {
        const script = document.createElement("script");
        script.src = "https://www.youtube.com/iframe_api";
        document.body.appendChild(script);
      }
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prev?.();
        mount();
      };
    }

    return () => {
      playerRef.current?.destroy();
      playerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!ready || !playerRef.current) return;
    playerRef.current.loadVideoById(track.youtubeId);
    setTime(0);
  }, [index, ready, track.youtubeId]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      if (!playerRef.current) return;
      setTime(playerRef.current.getCurrentTime() || 0);
      setDuration(playerRef.current.getDuration() || 0);
    }, 500);
    return () => window.clearInterval(id);
  }, [playing]);

  function toggle() {
    if (!playerRef.current) return;
    if (playing) playerRef.current.pauseVideo();
    else playerRef.current.playVideo();
  }

  return (
    <section
      aria-label="Site player"
      style={{
        marginTop: "2.5rem",
        padding: "1.25rem",
        background: "#0d1f18",
        color: "#f7f4ee",
        border: "1px solid rgba(247, 244, 238, 0.2)",
      }}
    >
      <p
        style={{
          fontFamily: "var(--mono)",
          fontSize: "0.72rem",
          fontWeight: 700,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: "#6ad19e",
          margin: "0 0 0.75rem",
        }}
      >
        Site Player
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "1.25rem", alignItems: "center" }}>
        <div style={{ width: 200, height: 200, flexShrink: 0, background: "#000" }}>
          <div ref={hostRef} />
        </div>

        <div style={{ flex: 1, minWidth: 220 }}>
          <p style={{ margin: 0, fontWeight: 700, fontSize: "1.1rem" }}>{track.title}</p>
          <p style={{ margin: "0.15rem 0 0.9rem", opacity: 0.75, fontSize: "0.95rem" }}>{track.artist}</p>

          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.85rem" }}>
            <button
              type="button"
              onClick={() => setIndex((i) => (i - 1 + TEST_TRACKS.length) % TEST_TRACKS.length)}
              style={{
                padding: "0.4rem 0.7rem",
                border: "1px solid rgba(247, 244, 238, 0.4)",
                background: "transparent",
                color: "#f7f4ee",
                fontFamily: "var(--mono)",
                fontSize: "0.72rem",
                cursor: "pointer",
              }}
            >
              Prev
            </button>
            <button
              type="button"
              onClick={toggle}
              disabled={!ready}
              style={{
                padding: "0.4rem 0.9rem",
                border: "none",
                background: "#168053",
                color: "#f7f4ee",
                fontFamily: "var(--mono)",
                fontSize: "0.72rem",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                cursor: "pointer",
              }}
            >
              {playing ? "Pause" : "Play"}
            </button>
            <button
              type="button"
              onClick={() => setIndex((i) => (i + 1) % TEST_TRACKS.length)}
              style={{
                padding: "0.4rem 0.7rem",
                border: "1px solid rgba(247, 244, 238, 0.4)",
                background: "transparent",
                color: "#f7f4ee",
                fontFamily: "var(--mono)",
                fontSize: "0.72rem",
                cursor: "pointer",
              }}
            >
              Next
            </button>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            <span style={{ fontFamily: "var(--mono)", fontSize: "0.7rem", opacity: 0.75 }}>{fmt(time)}</span>
            <input
              type="range"
              min={0}
              max={duration || 100}
              value={time}
              onChange={(e) => {
                const next = Number(e.target.value);
                setTime(next);
                playerRef.current?.seekTo(next, true);
              }}
              style={{ flex: 1, accentColor: "#168053" }}
              aria-label="Seek"
            />
            <span style={{ fontFamily: "var(--mono)", fontSize: "0.7rem", opacity: 0.75 }}>{fmt(duration)}</span>
          </div>

          <ol style={{ margin: "1rem 0 0", paddingLeft: "1.2rem", fontSize: "0.88rem" }}>
            {TEST_TRACKS.map((t, idx) => (
              <li key={t.id} style={{ marginBottom: "0.25rem" }}>
                <button
                  type="button"
                  onClick={() => setIndex(idx)}
                  style={{
                    background: "none",
                    border: "none",
                    padding: 0,
                    color: idx === index ? "#6ad19e" : "#f7f4ee",
                    fontWeight: idx === index ? 700 : 400,
                    cursor: "pointer",
                    fontFamily: "inherit",
                  }}
                >
                  {t.title} - {t.artist}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
