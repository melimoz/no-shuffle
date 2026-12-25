"use client";

import { useId, useState } from "react";
import { RichText } from "@/components/RichText";
import type { Nomination, NominationTarget } from "@/lib/submission-types";

const SIDEBAR_COPY = {
  song: {
    kicker: "Submission Guide · Songs",
    title: "What makes a good pick",
    items: [
      "Include the Spotify track link so it is easy to cue up.",
      "One or two honest sentences on why it belongs in the sequence beats a press release.",
      "Old favorites, deep cuts, and brand-new singles are all fair game.",
    ],
  },
  mix: {
    kicker: "Submission Guide · Mixes",
    title: "Sending a full playlist",
    items: [
      "Sequenced playlists work best. Tell me the mood, the story, or why the order matters.",
      "Make sure the Spotify link is public so I can listen straight through.",
      "I listen to every mix myself before anything goes up on the site.",
    ],
  },
  artist: {
    kicker: "Submission Guide · Artists",
    title: "Before you pitch",
    items: [
      "I listen to everything myself, though I can't reply to every submission or guarantee coverage.",
      "Skip AI-generated tracks. Human-made music only.",
      "Streaming links, Bandcamp, or private listen links are all welcome.",
    ],
  },
} as const;

export function SubmitHub({
  initialTab,
  nominations: initialNominations,
  targets,
  nominateHeading,
  nominateBlurb,
  mixHeading,
  mixBlurb,
  boardHeading,
}: {
  initialTab: "song" | "mix" | "artist";
  nominations: Nomination[];
  targets: NominationTarget[];
  nominateHeading: string;
  nominateBlurb: string;
  mixHeading: string;
  mixBlurb: string;
  boardHeading: string;
}) {
  const [tab, setTab] = useState(initialTab);
  const [nominations, setNominations] = useState(initialNominations);
  const [filter, setFilter] = useState("all");
  const [songNote, setSongNote] = useState("");
  const [mixNote, setMixNote] = useState("");
  const [artistNote, setArtistNote] = useState("");
  const [songPending, setSongPending] = useState(false);
  const [mixPending, setMixPending] = useState(false);
  const [artistPending, setArtistPending] = useState(false);
  const [cosignPending, setCosignPending] = useState("");

  const playlistId = useId();
  const artistId = useId();
  const titleId = useId();
  const trackId = useId();
  const nameId = useId();
  const whyId = useId();
  const mixTitleId = useId();
  const mixLinkId = useId();
  const mixNameId = useId();
  const pitchId = useId();
  const filterId = useId();

  const subArtistId = useId();
  const subTitleId = useId();
  const subLinkId = useId();
  const subReleaseId = useId();
  const subLocationId = useId();
  const subEmailId = useId();
  const subPitchId = useId();

  function select(next: "song" | "mix" | "artist") {
    setTab(next);
    const url = next === "mix" ? "/submit?tab=mix" : next === "artist" ? "/submit?tab=artist" : "/submit";
    window.history.replaceState(null, "", url);
  }

  async function sendSong(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setSongPending(true);
    setSongNote("");
    const response = await fetch("/api/nominations", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        playlist: data.get("playlist"),
        artist: data.get("artist"),
        title: data.get("title"),
        spotifyUrl: data.get("spotifyUrl"),
        name: data.get("name"),
        note: data.get("note"),
        company: data.get("company"),
      }),
    });
    const body = (await response.json().catch(() => null)) as { nominations?: Nomination[]; error?: string } | null;
    setSongPending(false);
    if (!response.ok || !body?.nominations) {
      setSongNote(body?.error ?? "Couldn’t send that.");
      return;
    }
    setNominations(body.nominations);
    setFilter("all");
    form.reset();
    setSongNote("On the board.");
  }

  async function sendMix(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setMixPending(true);
    setMixNote("");
    const response = await fetch("/api/mixes", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: data.get("title"),
        spotifyUrl: data.get("spotifyUrl"),
        name: data.get("name"),
        pitch: data.get("pitch"),
        company: data.get("company"),
      }),
    });
    const body = (await response.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
    setMixPending(false);
    if (!response.ok || !body?.ok) {
      setMixNote(body?.error ?? "Couldn’t send that.");
      return;
    }
    form.reset();
    setMixNote("Got it. I listen to every mix before it goes up.");
  }

  async function sendArtist(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setArtistPending(true);
    setArtistNote("");
    const response = await fetch("/api/artist-submissions", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        artist: data.get("artist"),
        title: data.get("title"),
        link: data.get("link"),
        releaseDate: data.get("releaseDate"),
        location: data.get("location"),
        email: data.get("email"),
        pitch: data.get("pitch"),
        company: data.get("company"),
      }),
    });
    const body = (await response.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
    setArtistPending(false);
    if (!response.ok || !body?.ok) {
      setArtistNote(body?.error ?? "Couldn’t send that.");
      return;
    }
    form.reset();
    setArtistNote("Got it. I listen to everything myself, though I can’t reply to every pitch.");
  }

  async function cosign(id: string) {
    setCosignPending(id);
    setSongNote("");
    const response = await fetch("/api/nominations/cosign", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const body = (await response.json().catch(() => null)) as { nominations?: Nomination[]; error?: string } | null;
    setCosignPending("");
    if (!response.ok || !body?.nominations) {
      setSongNote(body?.error ?? "Couldn’t cosign that.");
      return;
    }
    setNominations(body.nominations);
  }

  const visible = nominations.filter((item) => filter === "all" || item.playlist === filter);
  const guide = SIDEBAR_COPY[tab];

  function tabStyle(active: boolean): React.CSSProperties {
    return {
      background: active ? "#061a12" : "#ffffff",
      color: active ? "#f6f4ef" : "#061a12",
      border: active ? "2px solid #009963" : "1px solid rgba(6, 26, 18, 0.22)",
      fontWeight: active ? 800 : 600,
    };
  }

  const rowGridStyle: React.CSSProperties = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "0.85rem",
  };

  return (
    <div className="submit-hub">
      <div className="service-toggle" role="tablist" aria-label="What to send" style={{ marginBottom: "1.25rem" }}>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "song"}
          aria-pressed={tab === "song"}
          onClick={() => select("song")}
          style={tabStyle(tab === "song")}
        >
          {nominateHeading}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "mix"}
          aria-pressed={tab === "mix"}
          onClick={() => select("mix")}
          style={tabStyle(tab === "mix")}
        >
          {mixHeading}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "artist"}
          aria-pressed={tab === "artist"}
          onClick={() => select("artist")}
          style={tabStyle(tab === "artist")}
        >
          For Artists
        </button>
      </div>

      <div className="article-grid" style={{ alignItems: "start" }}>
        <div
          style={{
            background: "#ffffff",
            border: "1px solid rgba(6, 26, 18, 0.16)",
            padding: "1.35rem 1.45rem",
          }}
        >
          {tab === "song" ? (
            <div role="tabpanel" aria-label={nominateHeading}>
              {nominateBlurb ? (
                <p className="lede" style={{ marginTop: 0, marginBottom: "1.1rem" }}>
                  <RichText text={nominateBlurb} />
                </p>
              ) : null}
              <form className="comment-form" onSubmit={(event) => void sendSong(event)} style={{ maxWidth: "none" }}>
                <div className="comment-field">
                  <label htmlFor={playlistId}>Playlist</label>
                  <select id={playlistId} name="playlist" defaultValue={targets[0]?.id ?? "general"} required>
                    {targets.map((target) => (
                      <option key={target.id} value={target.id}>
                        {target.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div style={rowGridStyle}>
                  <div className="comment-field">
                    <label htmlFor={artistId}>Artist</label>
                    <input id={artistId} name="artist" required maxLength={80} autoComplete="off" />
                  </div>
                  <div className="comment-field">
                    <label htmlFor={titleId}>Song title</label>
                    <input id={titleId} name="title" required maxLength={120} autoComplete="off" />
                  </div>
                </div>
                <div style={rowGridStyle}>
                  <div className="comment-field">
                    <label htmlFor={trackId}>Spotify track link</label>
                    <input id={trackId} name="spotifyUrl" type="url" inputMode="url" placeholder="https://open.spotify.com/track/..." maxLength={180} />
                  </div>
                  <div className="comment-field">
                    <label htmlFor={nameId}>Your name</label>
                    <input id={nameId} name="name" required maxLength={60} autoComplete="name" />
                  </div>
                </div>
                <div className="comment-field">
                  <label htmlFor={whyId}>Why it belongs</label>
                  <textarea id={whyId} name="note" required maxLength={280} rows={3} placeholder="One or two sentences." />
                </div>
                <div className="hp" aria-hidden="true">
                  <label>
                    Company
                    <input name="company" tabIndex={-1} autoComplete="off" />
                  </label>
                </div>
                <button className="solid" type="submit" disabled={songPending}>
                  {songPending ? "Sending" : "Nominate"}
                </button>
                {songNote ? <p className="comment-note">{songNote}</p> : null}
              </form>
            </div>
          ) : tab === "mix" ? (
            <div role="tabpanel" aria-label={mixHeading}>
              {mixBlurb ? (
                <p className="lede" style={{ marginTop: 0, marginBottom: "1.1rem" }}>
                  <RichText text={mixBlurb} />
                </p>
              ) : null}
              <form className="comment-form" onSubmit={(event) => void sendMix(event)} style={{ maxWidth: "none" }}>
                <div style={rowGridStyle}>
                  <div className="comment-field">
                    <label htmlFor={mixTitleId}>Playlist title</label>
                    <input id={mixTitleId} name="title" required maxLength={80} autoComplete="off" />
                  </div>
                  <div className="comment-field">
                    <label htmlFor={mixNameId}>Your name</label>
                    <input id={mixNameId} name="name" required maxLength={60} autoComplete="name" />
                  </div>
                </div>
                <div className="comment-field">
                  <label htmlFor={mixLinkId}>Spotify playlist link</label>
                  <input
                    id={mixLinkId}
                    name="spotifyUrl"
                    type="url"
                    inputMode="url"
                    required
                    placeholder="https://open.spotify.com/playlist/..."
                    maxLength={180}
                  />
                </div>
                <div className="comment-field">
                  <label htmlFor={pitchId}>The pitch</label>
                  <textarea id={pitchId} name="pitch" required maxLength={480} rows={4} placeholder="Two or three sentences on the vibe or the story." />
                </div>
                <div className="hp" aria-hidden="true">
                  <label>
                    Company
                    <input name="company" tabIndex={-1} autoComplete="off" />
                  </label>
                </div>
                <button className="solid" type="submit" disabled={mixPending}>
                  {mixPending ? "Sending" : "Send the mix"}
                </button>
                {mixNote ? <p className="comment-note">{mixNote}</p> : null}
              </form>
            </div>
          ) : (
            <div role="tabpanel" aria-label="For Artists">
              <p className="lede" style={{ marginTop: 0, marginBottom: "1.1rem" }}>
                Making something you think belongs on No Shuffle? Send the track or release below. I listen to everything myself, can&apos;t guarantee coverage, and don&apos;t cover AI-generated music.
              </p>
              <form className="comment-form" onSubmit={(event) => void sendArtist(event)} style={{ maxWidth: "none" }}>
                <div style={rowGridStyle}>
                  <div className="comment-field">
                    <label htmlFor={subArtistId}>Artist / band name</label>
                    <input id={subArtistId} name="artist" required maxLength={80} autoComplete="off" />
                  </div>
                  <div className="comment-field">
                    <label htmlFor={subTitleId}>Track or release title</label>
                    <input id={subTitleId} name="title" required maxLength={120} autoComplete="off" />
                  </div>
                </div>
                <div className="comment-field">
                  <label htmlFor={subLinkId}>Streaming or listen link</label>
                  <input
                    id={subLinkId}
                    name="link"
                    type="url"
                    inputMode="url"
                    required
                    placeholder="https://open.spotify.com/..., Bandcamp, or private link"
                    maxLength={300}
                  />
                </div>
                <div style={rowGridStyle}>
                  <div className="comment-field">
                    <label htmlFor={subReleaseId}>Release date (optional)</label>
                    <input id={subReleaseId} name="releaseDate" maxLength={40} placeholder="e.g. Jan 16, 2027 or Out now" />
                  </div>
                  <div className="comment-field">
                    <label htmlFor={subLocationId}>Hometown / genre (optional)</label>
                    <input id={subLocationId} name="location" maxLength={80} placeholder="e.g. Portland, OR · indie rock" />
                  </div>
                </div>
                <div className="comment-field">
                  <label htmlFor={subEmailId}>Contact email (optional)</label>
                  <input id={subEmailId} name="email" type="email" maxLength={120} autoComplete="email" />
                </div>
                <div className="comment-field">
                  <label htmlFor={subPitchId}>Short pitch</label>
                  <textarea id={subPitchId} name="pitch" required maxLength={420} rows={3} placeholder="Two or three sentences on the song and who you are." />
                </div>
                <div className="hp" aria-hidden="true">
                  <label>
                    Company
                    <input name="company" tabIndex={-1} autoComplete="off" />
                  </label>
                </div>
                <button className="solid" type="submit" disabled={artistPending}>
                  {artistPending ? "Sending" : "Send submission"}
                </button>
                {artistNote ? <p className="comment-note">{artistNote}</p> : null}
              </form>
            </div>
          )}
        </div>

        <aside
          style={{
            background: "#061a12",
            color: "#f6f4ef",
            border: "2px solid #009963",
            padding: "1.15rem 1.2rem",
          }}
        >
          <p
            style={{
              margin: "0 0 0.35rem",
              fontFamily: "var(--font-mono)",
              fontSize: "0.66rem",
              fontWeight: 700,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "#009963",
            }}
          >
            {guide.kicker}
          </p>
          <h2
            style={{
              margin: "0 0 0.75rem",
              fontSize: "1.2rem",
              fontWeight: 800,
              lineHeight: 1.15,
              color: "#f6f4ef",
            }}
          >
            {guide.title}
          </h2>
          <ul
            style={{
              margin: 0,
              paddingLeft: "1.1rem",
              display: "grid",
              gap: "0.6rem",
              fontSize: "0.86rem",
              lineHeight: 1.45,
              color: "rgba(246, 244, 239, 0.86)",
            }}
          >
            {guide.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div
            style={{
              marginTop: "1rem",
              paddingTop: "0.85rem",
              borderTop: "1px solid rgba(0, 153, 99, 0.35)",
              fontSize: "0.78rem",
              color: "rgba(246, 244, 239, 0.72)",
              lineHeight: 1.4,
            }}
          >
            Every submission goes straight to Melissa. No algorithms, no PR queues.
          </div>
        </aside>
      </div>

      {tab === "song" ? (
        <section className="nom-board" aria-labelledby="nomination-board" style={{ marginTop: "2rem" }}>
          <div className="section-head">
            <h2 id="nomination-board">{boardHeading}</h2>
          </div>
          <div className="comment-field nom-filter">
            <label htmlFor={filterId}>Show</label>
            <select id={filterId} value={filter} onChange={(event) => setFilter(event.target.value)}>
              <option value="all">All</option>
              {targets.map((target) => (
                <option key={target.id} value={target.id}>
                  {target.label}
                </option>
              ))}
            </select>
          </div>
          {visible.length ? (
            <ul>
              {visible.map((item) => (
                <li key={item.id} className="nom-card scrap">
                  <div className="nom-top">
                    <h3>
                      {item.artist} - {item.title}
                    </h3>
                    {item.added ? <span className="added-stamp">Added</span> : null}
                  </div>
                  <p className="nom-pill">{item.playlistLabel}</p>
                  {item.spotifyUrl ? (
                    <p>
                      <a href={item.spotifyUrl} target="_blank" rel="noopener noreferrer">
                        Listen on Spotify
                      </a>
                    </p>
                  ) : null}
                  <p className="nom-credit">{item.name}</p>
                  <p className="nom-note">{item.note}</p>
                  <button
                    type="button"
                    aria-pressed={item.mine}
                    disabled={item.mine || cosignPending === item.id}
                    onClick={() => void cosign(item.id)}
                  >
                    {item.mine ? "Cosigned" : cosignPending === item.id ? "Cosigning" : "Cosign (+1)"}
                    <span>{item.cosigns}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="comment-empty">{nominations.length ? "Nothing for that playlist yet." : "No nominations yet. Yours can be first."}</p>
          )}
        </section>
      ) : null}
    </div>
  );
}
