"use client";

import { useId, useRef, useState } from "react";
import { BackupDesk } from "@/components/BackupDesk";
import { CommentModeration } from "@/components/CommentModeration";
import { FavoritesDesk } from "@/components/FavoritesDesk";
import { LyricBank } from "@/components/LyricBank";
import { Rating } from "@/components/Rating";
import { SubmissionDesk } from "@/components/SubmissionDesk";
import { SiteCopyFields } from "@/components/SiteCopyFields";
import { SubscriberList } from "@/components/SubscriberList";
import { VideoDesk } from "@/components/VideoDesk";
import type { HouseFavorite } from "@/lib/favorites";
import type { ShelfVideo } from "@/lib/videos";
import type { ReaderComment } from "@/lib/comment-types";
import type { Lyric } from "@/lib/lyric-types";
import type { GuestMix, Nomination } from "@/lib/submission-types";
import type { Subscriber } from "@/lib/subscriber-types";
import { anchorsToMarkdown } from "@/lib/rich-text";
import { isVerdict, replaceVerdictInProse, SIDE_TAG_PRESETS, VERDICT_NOTES, VERDICTS, type Verdict } from "@/lib/verdicts";

type Item = {
  id: string;
  slug: string;
  seeded: boolean;
  href: string;
  custom: boolean;
  body: Record<string, unknown>;
};

type TrashItem = {
  id: string;
  kind: "post" | "song" | "playlist";
  slug: string;
  title: string;
};

type Catalog = {
  posts: Item[];
  songs: Item[];
  listicles: Item[];
  playlists: Item[];
  about: Item;
  pinned: Item;
  lead: Item;
  settings: Item;
  videos: Item;
  favorites: Item;
  trash: TrashItem[];
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

function lines(value: unknown) {
  if (Array.isArray(value)) return value.map((part) => anchorsToMarkdown(String(part))).join("\n\n");
  return typeof value === "string" ? anchorsToMarkdown(value) : "";
}

function splitLines(value: string) {
  return value
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function StudioLogin() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const password = String(new FormData(event.currentTarget).get("password") ?? "");
    const response = await fetch("/api/studio/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setPending(false);
    if (!response.ok) {
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      setError(body?.error ?? "Couldn’t sign in.");
      return;
    }
    window.location.href = "/studio";
  }

  return (
    <form className="studio-login" onSubmit={submit}>
      <label>
        Password
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      <button className="solid" type="submit" disabled={pending}>
        {pending ? "Checking" : "Open studio"}
      </button>
      {error ? <p className="studio-error">{error}</p> : null}
    </form>
  );
}

export function StudioEditor({
  catalog,
  lyrics,
  subscribers: initialSubscribers,
  comments: initialComments,
  nominations,
  mixes,
}: {
  catalog: Catalog;
  lyrics: Lyric[];
  subscribers: Subscriber[];
  comments: ReaderComment[];
  nominations: Nomination[];
  mixes: GuestMix[];
}) {
  const [bank, setBank] = useState(lyrics);
  const [subscribers, setSubscribers] = useState(initialSubscribers);
  const [comments, setComments] = useState(initialComments);
  const [posts, setPosts] = useState(catalog.posts);
  const [songs, setSongs] = useState(catalog.songs);
  const [listicles, setListicles] = useState(catalog.listicles);
  const [playlists, setPlaylists] = useState(catalog.playlists);
  const [about, setAbout] = useState(catalog.about);
  const [pinned, setPinned] = useState(catalog.pinned);
  const [lead, setLead] = useState(catalog.lead);
  const [favorites, setFavorites] = useState(catalog.favorites);
  const [trash, setTrash] = useState<TrashItem[]>(catalog.trash ?? []);
  const [settings, setSettings] = useState(catalog.settings);
  const leadFieldId = useId();
  const [key, setKey] = useState("pinned");
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState("");

  function selectKey(next: string) {
    setKey(next);
    setConfirmDeleteId("");
    setStatus("");
  }

  const groups = [
    { label: "Site", items: [settings] },
    { label: "Homepage", items: [lead, pinned, favorites] },
    { label: "Reviews", items: posts },
    { label: "Song of the Day", items: songs },
    { label: "Listicles", items: listicles },
    { label: "Playlists", items: playlists },
    { label: "About", items: [about] },
  ];
  const current =
    settings.id === key
      ? settings
      : lead.id === key
      ? lead
      : pinned.id === key
        ? pinned
        : about.id === key
        ? about
        : posts.find((item) => item.id === key) ??
          songs.find((item) => item.id === key) ??
          listicles.find((item) => item.id === key) ??
          playlists.find((item) => item.id === key) ??
          pinned;

  function replace(next: Item) {
    if (next.id === "settings" || current.id === "settings") setSettings(next);
    else if (next.id === "lead" || current.id === "lead") setLead(next);
    else if (next.id === "pinned" || current.id === "pinned") setPinned(next.id ? next : { ...pinned, ...next });
    else if (next.id === "about" || current.id === "about") setAbout(next);
    else if (posts.some((item) => item.id === current.id) || current.id.startsWith("draft-post")) {
      setPosts((items) => items.map((item) => (item.id === current.id ? next : item)));
    } else if (songs.some((item) => item.id === current.id) || current.id.startsWith("draft-song")) {
      setSongs((items) => items.map((item) => (item.id === current.id ? next : item)));
    } else if (playlists.some((item) => item.id === current.id) || current.id.startsWith("draft-playlist")) {
      setPlaylists((items) => items.map((item) => (item.id === current.id ? next : item)));
    } else {
      setListicles((items) => items.map((item) => (item.id === current.id ? next : item)));
    }
    if (next.id && next.id !== key) setKey(next.id);
  }

  function update(field: string, value: string | string[]) {
    replace({ ...current, body: { ...current.body, [field]: value } });
  }

  function proseForSave(value: unknown, limit?: number) {
    const parts = Array.isArray(value)
      ? value.map((part) => anchorsToMarkdown(String(part)))
      : typeof value === "string"
        ? splitLines(value).map((part) => anchorsToMarkdown(part))
        : [];
    return typeof limit === "number" ? parts.slice(0, limit) : parts;
  }

  function setVerdict(next: string) {
    const previous = String(current.body.verdict ?? "WORTH A SPIN");
    const prose = replaceVerdictInProse(lines(current.body.paragraphs), previous, next);
    replace({ ...current, body: { ...current.body, verdict: next, paragraphs: prose } });
  }

  function uniqueSlug(raw: string, fallback: string, existing: Set<string>) {
    const base = slugify(raw) || fallback;
    if (!existing.has(base)) return base;
    for (let n = 2; n < 200; n += 1) {
      const candidate = `${base.slice(0, 75)}-${n}`;
      if (!existing.has(candidate)) return candidate;
    }
    return `${base.slice(0, 68)}-${Date.now().toString(36)}`;
  }

  async function save() {
    setPending(true);
    setStatus("");
    let item = current;
    if (item.id.startsWith("draft-post")) {
      const taken = new Set([...posts.map((post) => post.slug), ...trash.filter((t) => t.kind === "post").map((t) => t.slug)]);
      const slug = uniqueSlug(String(item.body.title || ""), "new-review", taken);
      item = { ...item, id: `post:${slug}`, slug, href: `/reviews/${slug}` };
    }
    if (item.id.startsWith("draft-song")) {
      const taken = new Set([...songs.map((song) => song.slug), ...trash.filter((t) => t.kind === "song").map((t) => t.slug)]);
      const slug = uniqueSlug(String(item.body.title || ""), "new-song", taken);
      item = { ...item, id: `song:${slug}`, slug, href: "/song-of-the-day" };
    }
    if (item.id.startsWith("draft-playlist")) {
      const taken = new Set([
        ...playlists.map((piece) => piece.slug),
        ...trash.filter((t) => t.kind === "playlist").map((t) => t.slug),
      ]);
      const slug = uniqueSlug(String(item.body.title || ""), "new-playlist", taken);
      item = { ...item, id: `playlist:${slug}`, slug, href: `/playlists/${slug}` };
    }
    const kind = item.id.includes(":") ? item.id.split(":")[0] : item.id;
    const payload = { ...item.body };
    if ("paragraphs" in payload) payload.paragraphs = proseForSave(payload.paragraphs);
    if ("commentary" in payload) payload.commentary = proseForSave(payload.commentary, 2);
    const response = await fetch("/api/studio/docs", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: item.id, kind, slug: item.slug, body: payload }),
    });
    setPending(false);
    const body = (await response.json().catch(() => null)) as { error?: string; body?: Record<string, unknown> } | null;
    if (!response.ok) {
      setStatus(body?.error ?? "Couldn’t save.");
      return;
    }
    const nextBody: Record<string, unknown> = { ...payload };
    if ((kind === "song" || kind === "post" || kind === "playlist") && body?.body && typeof body.body.cover === "string") {
      nextBody.cover = body.body.cover;
    }
    if ((kind === "song" || kind === "post" || kind === "playlist" || kind === "listicle") && body?.body && typeof body.body.appleUrl === "string") {
      nextBody.appleUrl = body.body.appleUrl;
    }
    if ((kind === "song" || kind === "post") && body?.body && typeof body.body.bandcampUrl === "string") {
      nextBody.bandcampUrl = body.body.bandcampUrl;
    }
    replace({ ...item, custom: true, body: nextBody });
    setConfirmDeleteId("");
    setStatus("Saved. The live page has it.");
  }

  async function revert() {
    if (!current.seeded || current.id.startsWith("draft")) return;
    setPending(true);
    setStatus("");
    const response = await fetch("/api/studio/docs", {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: current.id, mode: "revert" }),
    });
    setPending(false);
    if (!response.ok) {
      setStatus("Couldn’t revert.");
      return;
    }
    window.location.href = "/studio";
  }

  function discardDraft() {
    if (current.id === "draft-post") {
      const next = posts.filter((item) => item.id !== "draft-post");
      setPosts(next);
      selectKey(next[0]?.id ?? "pinned");
      return;
    }
    if (current.id === "draft-song") {
      const next = songs.filter((item) => item.id !== "draft-song");
      setSongs(next);
      selectKey(next[0]?.id ?? "pinned");
      return;
    }
    if (current.id === "draft-playlist") {
      const next = playlists.filter((item) => item.id !== "draft-playlist");
      setPlaylists(next);
      selectKey(next[0]?.id ?? "pinned");
    }
  }

  async function remove() {
    if (current.id.startsWith("draft")) {
      discardDraft();
      return;
    }
    const itemKind = current.id.split(":")[0];
    if (itemKind !== "post" && itemKind !== "song" && itemKind !== "playlist") return;
    setPending(true);
    setStatus("");
    const response = await fetch("/api/studio/docs", {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: current.id, mode: "delete" }),
    });
    const body = (await response.json().catch(() => null)) as { error?: string; restorable?: boolean } | null;
    setPending(false);
    if (!response.ok) {
      setStatus(body?.error ?? "Couldn’t delete.");
      return;
    }
    setConfirmDeleteId("");
    if (body?.restorable) {
      const title =
        itemKind === "song"
          ? `${String(current.body.artist ?? "")} - ${String(current.body.title ?? current.slug)}`.replace(/^ - /, "")
          : String(current.body.title || current.slug);
      setTrash((items) => [{ id: current.id, kind: itemKind, slug: current.slug, title }, ...items.filter((t) => t.id !== current.id)]);
    }
    if (itemKind === "post") {
      const next = posts.filter((item) => item.id !== current.id);
      setPosts(next);
      setKey(next[0]?.id ?? "pinned");
      setStatus("Deleted. It is off the live site.");
      return;
    }
    if (itemKind === "playlist") {
      const next = playlists.filter((item) => item.id !== current.id);
      setPlaylists(next);
      setKey(next[0]?.id ?? "pinned");
      setStatus("Deleted. It is off the live site.");
      return;
    }
    const next = songs.filter((item) => item.id !== current.id);
    setSongs(next);
    setKey(next[0]?.id ?? "pinned");
    setStatus("Deleted. It is off the live site.");
  }

  async function restoreFromTrash(id: string) {
    setPending(true);
    setStatus("");
    const response = await fetch("/api/studio/docs", {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, mode: "revert" }),
    });
    setPending(false);
    if (!response.ok) {
      setStatus("Couldn’t restore that item.");
      return;
    }
    window.location.href = "/studio";
  }

  async function signOut() {
    await fetch("/api/studio/logout", { method: "POST" });
    window.location.href = "/studio";
  }

  function addPost() {
    const draft: Item = {
      id: "draft-post",
      slug: "",
      seeded: false,
      href: "",
      custom: false,
      body: {
        title: "",
        dek: "",
        date: new Date().toISOString().slice(0, 10),
        artist: "",
        work: "",
        tags: "",
        verdict: "WORTH A SPIN",
        skips: "",
        sideTags: [],
        paragraphs: "",
        quote: "",
        category: "review",
        format: "song",
        spotifyUrl: "",
        appleUrl: "",
        bandcampUrl: "",
        cover: "",
        venue: "",
        city: "",
        showDate: "",
        opener: "",
        image: "",
      },
    };
    setPosts((items) => [draft, ...items.filter((item) => item.id !== "draft-post")]);
    setKey("draft-post");
  }

  function addSong() {
    const draft: Item = {
      id: "draft-song",
      slug: "",
      seeded: false,
      href: "/song-of-the-day",
      custom: false,
      body: {
        title: "",
        artist: "",
        year: "2026",
        list: "Song of the day",
        tags: "",
        commentary: "",
        spotifyUrl: "",
        appleUrl: "",
        bandcampUrl: "",
        cover: "",
        youtubeUrl: "",
        pinDate: new Date().toISOString().slice(0, 10),
      },
    };
    setSongs((items) => [...items.filter((item) => item.id !== "draft-song"), draft]);
    selectKey("draft-song");
  }

  function addPlaylist() {
    const draft: Item = {
      id: "draft-playlist",
      slug: "",
      seeded: false,
      href: "",
      custom: false,
      body: {
        title: "",
        dek: "",
        date: new Date().toISOString().slice(0, 10),
        stamp: "MIX",
        subtitle: "Melissa Shain",
        trackCount: "",
        spotifyUrl: "",
        appleUrl: "",
        cover: "",
        pull: "",
        paragraphs: "",
      },
    };
    setPlaylists((items) => [draft, ...items.filter((item) => item.id !== "draft-playlist")]);
    selectKey("draft-playlist");
  }

  const body = current.body;
  const kind = current.id.startsWith("draft-post")
    ? "post"
    : current.id.startsWith("draft-song")
      ? "song"
      : current.id.startsWith("draft-playlist")
        ? "playlist"
        : current.id.includes(":")
          ? current.id.split(":")[0]
          : current.id;

  return (
    <div className="studio">
      <aside>
        {groups.map((group) => (
          <div key={group.label}>
            <p className="kicker">{group.label}</p>
            {group.items.map((item) => (
              <button key={item.id} type="button" className={item.id === key ? "is-on" : ""} onClick={() => selectKey(item.id)}>
                {String(item.body.title || item.body.note || group.label).slice(0, 48)}
                {item.custom ? " · edited" : ""}
              </button>
            ))}
          </div>
        ))}
        <p className="kicker">Videos</p>
        <button type="button" className={key === "videos" ? "is-on" : ""} onClick={() => selectKey("videos")}>
          Videos{catalog.videos.custom ? " · edited" : ""}
        </button>
        <p className="kicker">Lyrics</p>
        <button type="button" className={key === "lyrics" ? "is-on" : ""} onClick={() => selectKey("lyrics")}>
          Lyric Bank
        </button>
        <p className="kicker">Mail</p>
        <button type="button" className={key === "subscribers" ? "is-on" : ""} onClick={() => selectKey("subscribers")}>
          Subscribers
        </button>
        <p className="kicker">Readers</p>
        <button type="button" className={key === "comments" ? "is-on" : ""} onClick={() => selectKey("comments")}>
          Comments
        </button>
        <button type="button" className={key === "submissions" ? "is-on" : ""} onClick={() => selectKey("submissions")}>
          Submissions
        </button>
        {trash.length > 0 ? (
          <>
            <p className="kicker">Trash</p>
            <button type="button" className={key === "trash" ? "is-on" : ""} onClick={() => selectKey("trash")}>
              Deleted ({trash.length})
            </button>
          </>
        ) : null}
        <button type="button" onClick={addPost}>
          Add new Review
        </button>
        <button type="button" onClick={addSong}>
          Add new Song of the Day
        </button>
        <button type="button" onClick={addPlaylist}>
          Add new Playlist
        </button>
        <button type="button" onClick={signOut}>
          Sign out
        </button>
      </aside>
      {key === "trash" ? (
        <div className="video-desk">
          <p className="kicker">Trash</p>
          <h1>Deleted built-in items</h1>
          <p className="hint">
            Deleted articles, playlists, and songs are off the live site. Restore any built-in item below to bring it back.
          </p>
          {trash.length === 0 ? (
            <p className="hint">Trash is empty.</p>
          ) : (
            <ul className="video-desk-list">
              {trash.map((item) => (
                <li key={item.id} className="studio-actions">
                  <span>
                    <strong>{item.title}</strong> (
                    {item.kind === "post" ? "Article" : item.kind === "playlist" ? "Playlist" : "Song of the Day"})
                  </span>
                  <button type="button" disabled={pending} onClick={() => void restoreFromTrash(item.id)}>
                    Restore
                  </button>
                </li>
              ))}
            </ul>
          )}
          {status ? <p className="studio-status">{status}</p> : null}
        </div>
      ) : key === "favorites" ? (
        <FavoritesDesk
          initial={(favorites.body.items as HouseFavorite[]) ?? []}
          custom={favorites.custom}
          reviews={posts
            .filter((item) => !item.id.startsWith("draft"))
            .map((item) => ({
              slug: item.slug,
              title: String(item.body.title ?? item.slug),
              artist: String(item.body.artist ?? ""),
              work: String(item.body.work ?? ""),
              spotifyUrl: String(item.body.spotifyUrl ?? ""),
              cover: String(item.body.cover ?? ""),
            }))}
          onSaved={(items, custom) => setFavorites({ ...favorites, custom, body: { ...favorites.body, items } })}
        />
      ) : key === "videos" ? (
        <VideoDesk initial={(catalog.videos.body.items as ShelfVideo[]) ?? []} custom={catalog.videos.custom} />
      ) : key === "lyrics" ? (
        <LyricBank lyrics={bank} onChange={setBank} />
      ) : key === "subscribers" ? (
        <SubscriberList subscribers={subscribers} onChange={setSubscribers} />
      ) : key === "comments" ? (
        <CommentModeration comments={comments} onChange={setComments} />
      ) : key === "submissions" ? (
        <SubmissionDesk nominations={nominations} mixes={mixes} />
      ) : (
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <p className="kicker">{kind === "settings" ? "Site" : kind}</p>
        <h1>{String(body.title || body.note || "Studio")}</h1>
        {kind === "settings" ? (
          <>
            <p className="hint">
              These lines and photos show up across the site. The About bio stays in About. Clear a field and save to bring the original back.
            </p>
            <Field label="Masthead slogan" value={String(body.slogan ?? "")} onChange={(value) => update("slogan", value)} placeholder="Your algorithm didn't find this." />
            <Field label="Footer tagline" value={String(body.footerTagline ?? "")} onChange={(value) => update("footerTagline", value)} placeholder="Songs, in the order I put them." />
            <Field label="Footer sign-off" value={String(body.footerSignoff ?? "")} onChange={(value) => update("footerSignoff", value)} placeholder="Melissa Shain · © 2026 No Shuffle" />
            <ImageField
              label="About page photo"
              value={String(body.aboutPhoto ?? "")}
              onChange={(value) => update("aboutPhoto", value)}
              slot="about-photo"
              preview="wide"
            />
            <Field label="About photo alt text" value={String(body.aboutPhotoAlt ?? "")} onChange={(value) => update("aboutPhotoAlt", value)} />
            <Field label="About photo caption" value={String(body.aboutCaption ?? "")} onChange={(value) => update("aboutCaption", value)} area />
            <ImageField
              label="Author byline avatar"
              value={String(body.authorAvatar ?? "")}
              onChange={(value) => update("authorAvatar", value)}
              slot="author-avatar"
              preview="avatar"
            />
            <Field label="About page pull quote" value={String(body.pull ?? "")} onChange={(value) => update("pull", value)} area />
            <Field
              label="Sticker sheet artists"
              value={String(body.stickers ?? "")}
              onChange={(value) => update("stickers", value)}
              area
              placeholder="One per line, or separated by commas"
            />
            <Field label="Follow label" value={String(body.followKicker ?? "")} onChange={(value) => update("followKicker", value)} />
            <Field label="Follow heading" value={String(body.followHeading ?? "")} onChange={(value) => update("followHeading", value)} />
            <Field label="Follow signup line" value={String(body.followBlurb ?? "")} onChange={(value) => update("followBlurb", value)} area />
            <SiteCopyFields body={body} update={update} />
          </>
        ) : null}
        {kind === "lead" ? (
          <>
            <p className="hint">This stays in the dark box at the top of the homepage. Changing a date does not move it.</p>
            <div className="studio-field">
              <label htmlFor={leadFieldId}>Homepage lead article</label>
              <select id={leadFieldId} value={String(body.target ?? "")} onChange={(event) => update("target", event.target.value)}>
                <optgroup label="Best Of">
                  {listicles.map((item) => (
                    <option key={item.id} value={item.id}>
                      {String(item.body.title || item.slug)} · {String(item.body.date || "")}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Posts">
                  {posts
                    .filter((item) => !item.id.startsWith("draft"))
                    .map((item) => (
                      <option key={item.id} value={item.id}>
                        {String(item.body.title || item.slug)} · {String(item.body.date || "")}
                      </option>
                    ))}
                </optgroup>
              </select>
            </div>
          </>
        ) : null}
        {kind === "pinned" ? (
          <>
            <Field label="Image URL" value={String(body.src ?? "")} onChange={(value) => update("src", value)} />
            <Field label="Caption" value={String(body.note ?? "")} onChange={(value) => update("note", value)} area />
            <Field label="Photo credit" value={String(body.credit ?? "")} onChange={(value) => update("credit", value)} />
            <Field label="Credit link" value={String(body.creditUrl ?? "")} onChange={(value) => update("creditUrl", value)} />
            <Field label="Alt text" value={String(body.alt ?? "")} onChange={(value) => update("alt", value)} />
          </>
        ) : null}
        {kind === "post" ? (
          <>
            <Field label="Title" value={String(body.title ?? "")} onChange={(value) => update("title", value)} />
            <Field label="Dek" value={String(body.dek ?? "")} onChange={(value) => update("dek", value)} area />
            <Field label="Artist" value={String(body.artist ?? "")} onChange={(value) => update("artist", value)} />
            <Field label="Track or record" value={String(body.work ?? "")} onChange={(value) => update("work", value)} />
            <Field label="Date" value={String(body.date ?? "")} onChange={(value) => update("date", value)} />
            <label>
              Category
              <select value={String(body.category ?? "review")} onChange={(event) => update("category", event.target.value)}>
                <option value="review">Review</option>
                <option value="live">Live</option>
                <option value="opinion">Opinion</option>
                <option value="essays">Essay</option>
              </select>
            </label>
            {String(body.category ?? "review") === "review" ? (
              <label>
                Review type
                <select
                  value={String(body.format ?? "song")}
                  onChange={(event) => update("format", event.target.value)}
                >
                  <option value="album">Album</option>
                  <option value="ep">EP</option>
                  <option value="song">Song</option>
                </select>
              </label>
            ) : null}
            {String(body.category ?? "review") === "live" ? (
              <>
                <Field label="Venue" value={String(body.venue ?? "")} onChange={(value) => update("venue", value)} placeholder="Neumos" />
                <Field label="City" value={String(body.city ?? "")} onChange={(value) => update("city", value)} placeholder="Seattle, WA" />
                <Field
                  label="Show date"
                  value={String(body.showDate ?? "")}
                  onChange={(value) => update("showDate", value)}
                  placeholder="YYYY-MM-DD"
                />
                <Field label="Opener" value={String(body.opener ?? "")} onChange={(value) => update("opener", value)} placeholder="Support act" />
                <Field label="Photo" value={String(body.image ?? "")} onChange={(value) => update("image", value)} placeholder="https://" />
                <label>
                  Verdict
                  <select
                    value={isVerdict(String(body.verdict ?? "")) ? String(body.verdict) : ""}
                    onChange={(event) => {
                      const next = event.target.value;
                      if (!next) update("verdict", "");
                      else setVerdict(next);
                    }}
                  >
                    <option value="">No stamp</option>
                    {VERDICTS.map((verdict) => (
                      <option key={verdict}>{verdict}</option>
                    ))}
                  </select>
                </label>
                {isVerdict(String(body.verdict ?? "")) ? (
                  <VerdictPreview verdict={String(body.verdict) as Verdict} skips="" sideTags={[]} />
                ) : (
                  <p className="hint">A stamp is optional on a live review.</p>
                )}
              </>
            ) : String(body.category ?? "review") === "review" ? (
              <>
                <label>
                  Verdict
                  <select value={String(body.verdict ?? "WORTH A SPIN")} onChange={(event) => setVerdict(event.target.value)}>
                    {VERDICTS.map((verdict) => (
                      <option key={verdict}>{verdict}</option>
                    ))}
                  </select>
                </label>
                <VerdictPreview
                  verdict={isVerdict(String(body.verdict ?? "")) ? (String(body.verdict) as Verdict) : "WORTH A SPIN"}
                  skips={body.format === "album" || body.format === "ep" ? String(body.skips ?? "") : ""}
                  sideTags={Array.isArray(body.sideTags) ? body.sideTags.map(String) : []}
                />
                {body.format === "album" || body.format === "ep" ? (
                  <Field
                    label="Keepers (albums & EPs only)"
                    value={String(body.skips ?? "")}
                    onChange={(value) => update("skips", value)}
                    placeholder="7 of 11"
                  />
                ) : (
                  <p className="hint">A song review does not get a keeper line.</p>
                )}
                <SideTags
                  value={Array.isArray(body.sideTags) ? body.sideTags.map(String) : []}
                  onChange={(tags) => update("sideTags", tags)}
                />
              </>
            ) : (
              <p className="hint">Essays and opinions don’t get a verdict stamp.</p>
            )}
            <Field label="Tags" value={Array.isArray(body.tags) ? body.tags.join(", ") : String(body.tags ?? "")} onChange={(value) => update("tags", value)} />
            <Field label="Spotify link" value={String(body.spotifyUrl ?? "")} onChange={(value) => update("spotifyUrl", value)} />
            <Field
              label="Apple Music link (optional)"
              value={String(body.appleUrl ?? "")}
              onChange={(value) => update("appleUrl", value)}
              placeholder="Auto-matched on save (or paste music.apple.com URL)"
            />
            <Field
              label="Bandcamp link (optional)"
              value={String(body.bandcampUrl ?? "")}
              onChange={(value) => update("bandcampUrl", value)}
              placeholder="https://artist.bandcamp.com/..."
            />
            {String(body.category ?? "review") !== "live" ? (
              <>
                <Field
                  label="Artwork URL (optional)"
                  value={String(body.cover ?? "")}
                  onChange={(value) => update("cover", value)}
                  placeholder="Auto-filled from Spotify on save"
                />
                <p className="hint">Leave Artwork or Apple Music blank to auto-fill when you save.</p>
                {/^https:\/\//.test(String(body.cover ?? "").trim()) ? (
                  <img className="song-cover-preview" src={String(body.cover).trim()} alt="" />
                ) : null}
              </>
            ) : null}
            <Field label="Pull quote" value={String(body.quote ?? "")} onChange={(value) => update("quote", value)} area />
            <Field
              label="Body"
              value={lines(body.paragraphs)}
              onChange={(value) => update("paragraphs", value)}
              area
              links
            />
          </>
        ) : null}
        {kind === "song" ? (
          <>
            <Field label="Title" value={String(body.title ?? "")} onChange={(value) => update("title", value)} />
            <Field label="Artist" value={String(body.artist ?? "")} onChange={(value) => update("artist", value)} />
            <Field label="Date to pin" value={String(body.pinDate ?? "")} onChange={(value) => update("pinDate", value)} />
            <Field label="List label" value={String(body.list ?? "")} onChange={(value) => update("list", value)} />
            <Field label="Spotify link" value={String(body.spotifyUrl ?? "")} onChange={(value) => update("spotifyUrl", value)} />
            <Field
              label="Apple Music link (optional)"
              value={String(body.appleUrl ?? "")}
              onChange={(value) => update("appleUrl", value)}
              placeholder="Auto-matched on save (or paste music.apple.com URL)"
            />
            <Field
              label="Bandcamp link (optional)"
              value={String(body.bandcampUrl ?? "")}
              onChange={(value) => update("bandcampUrl", value)}
              placeholder="https://artist.bandcamp.com/..."
            />
            <Field
              label="Artwork URL (optional)"
              value={String(body.cover ?? "")}
              onChange={(value) => update("cover", value)}
              placeholder="Auto-filled from Spotify on save"
            />
            <p className="hint">Leave Artwork or Apple Music blank to auto-fill when you save.</p>
            {/^https:\/\//.test(String(body.cover ?? "").trim()) ? (
              <img className="song-cover-preview" src={String(body.cover).trim()} alt="" />
            ) : null}
            <Field label="YouTube link" value={String(body.youtubeUrl || body.youtubeId || "")} onChange={(value) => update("youtubeUrl", value)} />
            <Field
              label="Note"
              value={lines(body.commentary)}
              onChange={(value) => update("commentary", value)}
              area
              links
            />
          </>
        ) : null}
        {kind === "listicle" ? (
          <>
            <Field label="Date" value={String(body.date ?? "")} onChange={(value) => update("date", value)} />
            <Field label="Title" value={String(body.title ?? "")} onChange={(value) => update("title", value)} />
            <Field label="Dek" value={String(body.dek ?? "")} onChange={(value) => update("dek", value)} area />
            <Field
              label="Apple Music playlist link (optional)"
              value={String(body.appleUrl ?? "")}
              onChange={(value) => update("appleUrl", value)}
              placeholder="https://music.apple.com/us/playlist/..."
            />
            <Field label="Pull quote" value={String(body.pull ?? "")} onChange={(value) => update("pull", value)} area />
            <Field
              label="Notes"
              value={lines(body.paragraphs)}
              onChange={(value) => update("paragraphs", value)}
              area
              links
            />
          </>
        ) : null}
        {kind === "playlist" ? (
          <>
            <Field label="Title" value={String(body.title ?? "")} onChange={(value) => update("title", value)} />
            <Field label="Dek" value={String(body.dek ?? "")} onChange={(value) => update("dek", value)} area />
            <Field label="Date" value={String(body.date ?? "")} onChange={(value) => update("date", value)} placeholder="YYYY-MM-DD" />
            <Field label="Stamp" value={String(body.stamp ?? "")} onChange={(value) => update("stamp", value)} placeholder="MIX" />
            <Field label="Subtitle" value={String(body.subtitle ?? "")} onChange={(value) => update("subtitle", value)} placeholder="Melissa Shain" />
            <Field
              label="Track count (optional)"
              value={body.trackCount ? String(body.trackCount) : ""}
              onChange={(value) => update("trackCount", value)}
              placeholder="Leave blank if you do not want a track count"
            />
            <Field
              label="Spotify playlist link"
              value={String(body.spotifyUrl ?? "")}
              onChange={(value) => update("spotifyUrl", value)}
              placeholder="https://open.spotify.com/playlist/..."
            />
            <Field
              label="Apple Music playlist link (optional)"
              value={String(body.appleUrl ?? "")}
              onChange={(value) => update("appleUrl", value)}
              placeholder="https://music.apple.com/us/playlist/..."
            />
            <Field
              label="Artwork URL (optional)"
              value={String(body.cover ?? "")}
              onChange={(value) => update("cover", value)}
              placeholder="Auto-filled from Spotify on save"
            />
            <p className="hint">Leave blank to pull the playlist cover from Spotify when you save.</p>
            {/^https:\/\//.test(String(body.cover ?? "").trim()) ? (
              <img className="song-cover-preview" src={String(body.cover).trim()} alt="" />
            ) : null}
            <Field label="Pull quote (optional)" value={String(body.pull ?? "")} onChange={(value) => update("pull", value)} area />
            <Field
              label="Notes"
              value={lines(body.paragraphs)}
              onChange={(value) => update("paragraphs", value)}
              area
              links
            />
          </>
        ) : null}
        {kind === "about" ? (
          <>
            <p className="hint">This is the bio. The photo, caption, pull quote, sticker sheet, Right now, and the old ledger are in Site Settings.</p>
            <Field label="Description" value={String(body.description ?? "")} onChange={(value) => update("description", value)} area />
            <Field
              label="About"
              value={lines(body.paragraphs)}
              onChange={(value) => update("paragraphs", value)}
              area
              links
            />
          </>
        ) : null}
        <div className="studio-actions">
          <button className="solid" type="submit" disabled={pending}>
            {pending ? "Saving" : "Save"}
          </button>
          {current.id.startsWith("draft") ? (
            <button type="button" onClick={discardDraft} disabled={pending}>
              Discard draft
            </button>
          ) : null}
          {current.seeded && current.custom && !current.id.startsWith("draft") ? (
            <button type="button" onClick={() => void revert()} disabled={pending}>
              Revert to default
            </button>
          ) : null}
          {(kind === "post" || kind === "song" || kind === "playlist") && !current.id.startsWith("draft") ? (
            confirmDeleteId === current.id ? (
              <>
                <button type="button" className="solid" onClick={() => void remove()} disabled={pending}>
                  {pending ? "Deleting" : "Confirm delete"}
                </button>
                <button type="button" onClick={() => setConfirmDeleteId("")} disabled={pending}>
                  Cancel
                </button>
              </>
            ) : (
              <button type="button" onClick={() => setConfirmDeleteId(current.id)} disabled={pending}>
                Delete
              </button>
            )
          ) : null}
          {current.href ? (
            <a href={current.href} target="_blank" rel="noreferrer">
              View live
            </a>
          ) : null}
        </div>
        {status ? <p className="studio-status">{status}</p> : null}
        {kind === "settings" ? <BackupDesk /> : null}
      </form>
      )}
    </div>
  );
}

function sameTag(left: string, right: string) {
  return left.toLowerCase() === right.toLowerCase();
}

function SideTags({ value, onChange }: { value: string[]; onChange: (tags: string[]) => void }) {
  const [custom, setCustom] = useState("");
  const extras = value.filter((tag) => !SIDE_TAG_PRESETS.some((preset) => sameTag(preset, tag)));

  function toggle(tag: string) {
    const on = value.some((item) => sameTag(item, tag));
    onChange(on ? value.filter((item) => !sameTag(item, tag)) : [...value, tag].slice(0, 7));
  }

  function addCustom() {
    const next = custom.trim().slice(0, 32);
    if (!next || value.some((tag) => sameTag(tag, next))) {
      setCustom("");
      return;
    }
    onChange([...value, next].slice(0, 7));
    setCustom("");
  }

  return (
    <fieldset className="side-tag-field">
      <legend>Side tags</legend>
      <div className="side-tag-picks" role="group" aria-label="Preset side tags">
        {SIDE_TAG_PRESETS.map((tag) => {
          const on = value.some((item) => sameTag(item, tag));
          return (
            <button
              key={tag}
              type="button"
              aria-pressed={on}
              className={on ? "is-on" : undefined}
              onClick={() => toggle(tag)}
            >
              {tag}
            </button>
          );
        })}
      </div>
      {extras.length ? (
        <div className="side-tag-custom-list">
          {extras.map((tag) => (
            <button key={tag} type="button" aria-pressed="true" onClick={() => toggle(tag)}>
              {tag} ×
            </button>
          ))}
        </div>
      ) : null}
      <div className="side-tag-custom">
        <input
          value={custom}
          maxLength={32}
          placeholder="Custom tag"
          aria-label="Custom side tag"
          onChange={(event) => setCustom(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addCustom();
            }
          }}
        />
        <button type="button" onClick={addCustom}>
          Add
        </button>
      </div>
    </fieldset>
  );
}

function VerdictPreview({ verdict, skips, sideTags }: { verdict: Verdict; skips: string; sideTags: string[] }) {
  return (
    <div className="verdict-preview" aria-live="polite">
      <Rating detail rating={{ verdict, skips: skips.trim() || null, sideTags }} />
      <p className="hint">{VERDICT_NOTES[verdict]}</p>
    </div>
  );
}

function placeLink(value: string, start: number, end: number) {
  const selected = value.slice(start, end);
  const label = selected || "link text";
  const next = `${value.slice(0, start)}[${label}](https://...)${value.slice(end)}`;
  const urlFrom = start + label.length + 3;
  const labelFrom = start + 1;
  return {
    next,
    from: selected ? urlFrom : labelFrom,
    to: selected ? urlFrom + "https://...".length : labelFrom + label.length,
  };
}

function Field({
  label,
  value,
  onChange,
  area = false,
  links = false,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  area?: boolean;
  links?: boolean;
  placeholder?: string;
}) {
  const id = useId();
  const areaRef = useRef<HTMLTextAreaElement>(null);

  function addLink() {
    const node = areaRef.current;
    const start = node?.selectionStart ?? value.length;
    const end = node?.selectionEnd ?? start;
    const placed = placeLink(value, start, end);
    onChange(placed.next);
    requestAnimationFrame(() => {
      const next = areaRef.current;
      if (!next) return;
      next.focus();
      next.setSelectionRange(placed.from, placed.to);
    });
  }

  return (
    <div className="studio-field">
      <label htmlFor={id}>{label}</label>
      {links ? (
        <div className="link-tools">
          <button type="button" className="link-add" onClick={addLink}>
            Add Link
          </button>
          <p className="hint">Links: [label](https://url)</p>
        </div>
      ) : null}
      {area ? (
        <textarea
          ref={areaRef}
          id={id}
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          rows={label === "Sticker sheet artists" ? 12 : label === "Body" || label === "About" || label === "Notes" ? 10 : 3}
        />
      ) : (
        <input id={id} value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />
      )}
    </div>
  );
}

function ImageField({
  label,
  value,
  onChange,
  slot,
  preview,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  slot: "about-photo" | "author-avatar";
  preview: "wide" | "avatar";
}) {
  const id = useId();
  const fileId = useId();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [stamp, setStamp] = useState(0);
  const previewSrc = value && stamp ? `${value}${value.includes("?") ? "&" : "?"}v=${stamp}` : value;

  async function upload(file: File | undefined) {
    if (!file) return;
    if (file.size > 8_000_000) {
      setNote("That file is too big. Use one under 8 MB.");
      return;
    }
    setBusy(true);
    setNote("");
    const data = new FormData();
    data.set("slot", slot);
    data.set("file", file);
    const response = await fetch("/api/studio/media", { method: "POST", body: data });
    const body = (await response.json().catch(() => null)) as { error?: string; src?: string } | null;
    setBusy(false);
    if (!response.ok || !body?.src) {
      setNote(body?.error ?? "Couldn’t store that photo.");
      return;
    }
    onChange(body.src);
    setStamp(Date.now());
    setNote("Photo stored. Save to put it on the site.");
  }

  return (
    <div className="studio-field">
      <label htmlFor={id}>{label}</label>
      <input id={id} value={value} placeholder="https:// or /images/..." onChange={(event) => onChange(event.target.value)} />
      <div className="site-upload">
        <label className="link-add" htmlFor={fileId}>
          {busy ? "Uploading" : "Upload a photo"}
        </label>
        <input
          id={fileId}
          className="site-file"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            void upload(file);
          }}
        />
      </div>
      <p className="hint">Paste an https link, or upload a photo from your computer.</p>
      {previewSrc ? <img className={preview === "wide" ? "site-photo-preview" : "site-avatar-preview"} src={previewSrc} alt="" /> : null}
      {note ? <p className="hint">{note}</p> : null}
    </div>
  );
}
