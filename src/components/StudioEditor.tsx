"use client";

import { useEffect, useId, useRef, useState } from "react";
import { BackupDesk } from "@/components/BackupDesk";
import { CommentModeration } from "@/components/CommentModeration";
import { FavoritesDesk } from "@/components/FavoritesDesk";
import { LyricBank } from "@/components/LyricBank";
import { LeaderboardDesk } from "@/components/LeaderboardDesk";
import { MediaDesk } from "@/components/MediaDesk";
import { ProseBlocks } from "@/components/ProseBlocks";
import { Rating } from "@/components/Rating";
import { SubmissionDesk } from "@/components/SubmissionDesk";
import { ShuffleGridDesk } from "@/components/ShuffleGridDesk";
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
import { isVerdict, LIVE_VERDICTS, RECORD_VERDICTS, replaceVerdictInProse, SIDE_TAG_PRESETS, VERDICT_NOTES, type Verdict } from "@/lib/verdicts";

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
  kind: "post" | "song" | "playlist" | "listicle";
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

type KeyTrackRow = { position: number; note: string };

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
  const pinnedTargetFieldId = useId();
  const bannerTargetFieldId = useId();
  const [key, setKey] = useState("pinned");
  const [settingsTab, setSettingsTab] = useState<"brand" | "banner" | "about">("brand");
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [query, setQuery] = useState("");
  const [draftSlug, setDraftSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    Homepage: true,
    "Site & Pages": true,
  });
  const [confirmDeleteId, setConfirmDeleteId] = useState("");
  const [photoMatches, setPhotoMatches] = useState<
    { src: string; credit: string; license: string; licenseUrl: string; page: string; source: string }[]
  >([]);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoNote, setPhotoNote] = useState("");
  const [trackSyncBusy, setTrackSyncBusy] = useState(false);
  const [trackSyncNote, setTrackSyncNote] = useState("");

  function groupForKey(itemKey: string) {
    if (itemKey === "lead" || itemKey === "pinned" || itemKey === "favorites") return "Homepage";
    if (itemKey === "about" || itemKey === "settings" || itemKey === "page-copy") return "Site & Pages";
    if (itemKey === "draft-post" || itemKey.startsWith("post:")) return "Articles";
    if (itemKey === "draft-song" || itemKey.startsWith("song:")) return "Songs of the Day";
    if (itemKey === "draft-playlist" || itemKey.startsWith("playlist:")) return "Playlists";
    if (itemKey === "draft-listicle" || itemKey.startsWith("listicle:")) return "Best Of";
    return "Readers & Tools";
  }

  function studioLabelFor(item: Item, groupLabel: string) {
    if (item.id === "lead") return "Lead Article";
    if (item.id === "pinned") return "Pinned / Back Catalog";
    if (item.id === "about") return "About Page (Bio)";
    if (item.id === "settings") return "Site Settings";
    if (item.id === "page-copy") return "Page Intros & Copy";
    return String(item.body.title || item.body.note || groupLabel).slice(0, 48);
  }

  function selectKey(next: string, options?: { force?: boolean }) {
    if (next !== key && dirty && !options?.force) {
      const ok = window.confirm("You have unsaved changes. Leave without saving?");
      if (!ok) return;
    }
    setKey(next);
    setDirty(false);
    setConfirmDeleteId("");
    setStatus("");
    setDraftSlug("");
    setSlugTouched(false);
    setPhotoMatches([]);
    setPhotoNote("");
    setTrackSyncNote("");
    const group = groupForKey(next);
    setOpenGroups((prev) => ({ ...prev, [group]: true }));
  }

  function toggleGroup(label: string) {
    setOpenGroups((prev) => ({ ...prev, [label]: !prev[label] }));
  }

  function sortStudioItems(items: Item[], dateField: "date" | "pinDate" = "date") {
    return [...items].sort((a, b) => {
      const aDraft = a.id.startsWith("draft") || a.body.status === "draft" ? 1 : 0;
      const bDraft = b.id.startsWith("draft") || b.body.status === "draft" ? 1 : 0;
      if (aDraft !== bDraft) return bDraft - aDraft;

      const aDate = String(a.body[dateField] ?? a.body.date ?? "");
      const bDate = String(b.body[dateField] ?? b.body.date ?? "");
      if (aDate !== bDate) return bDate.localeCompare(aDate);

      return String(a.body.title ?? a.slug).localeCompare(String(b.body.title ?? b.slug));
    });
  }

  const pageCopyItem: Item = {
    ...settings,
    id: "page-copy",
    body: settings.body,
  };

  const groups = [
    { label: "Homepage", items: [lead, pinned] },
    { label: "Site & Pages", items: [settings, pageCopyItem, about] },
    { label: "Articles", items: sortStudioItems(posts, "date") },
    { label: "Songs of the Day", items: sortStudioItems(songs, "pinDate") },
    { label: "Playlists", items: sortStudioItems(playlists, "date") },
    { label: "Best Of", items: sortStudioItems(listicles, "date") },
  ];
  const current =
    key === "page-copy" || settings.id === key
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

  function replace(next: Item, markDirty = false) {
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
    if (next.id && next.id !== key && !(key === "page-copy" && next.id === "settings")) {
      setKey(next.id);
    }
    if (markDirty) setDirty(true);
  }

  function update(field: string, value: unknown) {
    replace({ ...current, body: { ...current.body, [field]: value } }, true);
    if (!slugTouched && typeof value === "string") {
      if (current.id === "draft-post" && (field === "work" || field === "title")) {
        const nextWork = field === "work" ? value : String(current.body.work ?? "");
        const nextTitle = field === "title" ? value : String(current.body.title ?? "");
        setDraftSlug(slugify(nextWork || nextTitle));
      } else if ((current.id === "draft-playlist" || current.id === "draft-listicle") && field === "title") {
        setDraftSlug(slugify(value));
      }
    }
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
    replace({ ...current, body: { ...current.body, verdict: next, paragraphs: prose } }, true);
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
      const preferred = draftSlug.trim() || String(item.body.work || item.body.title || "");
      const slug = uniqueSlug(preferred, "new-review", taken);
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
      const preferred = draftSlug.trim() || String(item.body.title || "");
      const slug = uniqueSlug(preferred, "new-playlist", taken);
      item = { ...item, id: `playlist:${slug}`, slug, href: `/playlists/${slug}` };
    }
    if (item.id.startsWith("draft-listicle")) {
      const taken = new Set([
        ...listicles.map((piece) => piece.slug),
        ...trash.filter((t) => t.kind === "listicle").map((t) => t.slug),
      ]);
      const preferred = draftSlug.trim() || String(item.body.title || "");
      const slug = uniqueSlug(preferred, "new-best-of", taken);
      item = { ...item, id: `listicle:${slug}`, slug, href: `/listicles/${slug}` };
    }
    const kind = item.id.includes(":") ? item.id.split(":")[0] : item.id;
    const payload = { ...item.body };
    if ("paragraphs" in payload) payload.paragraphs = proseForSave(payload.paragraphs);
    if ("commentary" in payload) payload.commentary = proseForSave(payload.commentary, 2);
    if ((kind === "playlist" || kind === "listicle") && Array.isArray(payload.keyTracks)) {
      payload.keyTracks = (payload.keyTracks as KeyTrackRow[])
        .map((row) => ({
          position: Number(row.position) || 0,
          note: String(row.note ?? "").trim(),
        }))
        .filter((row) => row.position > 0 && row.note.length > 0);
    }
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
    if ((kind === "song" || kind === "post" || kind === "playlist" || kind === "listicle") && body?.body && typeof body.body.cover === "string") {
      nextBody.cover = body.body.cover;
    }
    if ((kind === "song" || kind === "post" || kind === "playlist" || kind === "listicle") && body?.body && typeof body.body.appleUrl === "string") {
      nextBody.appleUrl = body.body.appleUrl;
    }
    if ((kind === "song" || kind === "post") && body?.body && typeof body.body.bandcampUrl === "string") {
      nextBody.bandcampUrl = body.body.bandcampUrl;
    }
    if (kind === "song" && body?.body && typeof body.body.year === "string") {
      nextBody.year = body.body.year;
    }
    if ((kind === "post" || kind === "playlist") && body?.body && (body.body.status === "draft" || body.body.status === "published")) {
      nextBody.status = body.body.status;
    }
    if ((kind === "playlist" || kind === "listicle") && body?.body) {
      if (Array.isArray(body.body.tracks)) {
        nextBody.tracks = body.body.tracks;
      }
      if (typeof body.body.trackCount === "number" && body.body.trackCount > 0) {
        nextBody.trackCount = body.body.trackCount;
      }
      if (Array.isArray(body.body.keyTracks)) {
        nextBody.keyTracks = body.body.keyTracks;
      }
    }
    replace({ ...item, custom: true, body: nextBody });
    setDirty(false);
    setDraftSlug("");
    setSlugTouched(false);
    setConfirmDeleteId("");
    setRevTick((n) => n + 1);
    setStatus(nextBody.status === "draft" ? "Saved as draft. Hidden from the live site." : "Saved. The live page has it.");
  }

  type RevisionItem = { id: string; savedAt: string; body: Record<string, unknown> };
  const [revisions, setRevisions] = useState<RevisionItem[]>([]);
  const [revTick, setRevTick] = useState(0);
  const isFormView = !["trash", "media", "favorites", "videos", "lyrics", "subscribers", "comments", "submissions", "shuffle-grid", "leaderboard"].includes(key);
  const saveRef = useRef(save);
  saveRef.current = save;

  useEffect(() => {
    if (!isFormView || current.id.startsWith("draft")) {
      setRevisions([]);
      return;
    }
    let cancelled = false;
    fetch(`/api/studio/revisions?id=${encodeURIComponent(current.id)}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { revisions?: RevisionItem[] } | null) => {
        if (!cancelled) setRevisions(Array.isArray(data?.revisions) ? data.revisions : []);
      })
      .catch(() => {
        if (!cancelled) setRevisions([]);
      });
    return () => {
      cancelled = true;
    };
  }, [current.id, isFormView, revTick]);

  function formatRevisionTime(iso: string) {
    const parsed = new Date(iso);
    if (Number.isNaN(parsed.getTime())) return iso.slice(0, 16);
    return parsed.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  }

  function applyRevision(value: string) {
    if (!value) return;
    if (value === "__builtin__") {
      if (!window.confirm("Revert to the original built-in version? Your current version will be saved in Version history.")) {
        return;
      }
      void revert();
      return;
    }
    const found = revisions.find((rev) => rev.id === value);
    if (!found) return;
    replace({ ...current, body: { ...current.body, ...found.body } }, true);
    setStatus(`Loaded version from ${formatRevisionTime(found.savedAt)}. Review and click Save to restore.`);
  }

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        if (!isFormView || pending) return;
        event.preventDefault();
        void saveRef.current();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFormView, pending]);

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
    setDirty(false);
    window.location.href = "/studio";
  }

  function discardDraft() {
    if (current.id === "draft-post") {
      const next = posts.filter((item) => item.id !== "draft-post");
      setPosts(next);
      selectKey(next[0]?.id ?? "pinned", { force: true });
      return;
    }
    if (current.id === "draft-song") {
      const next = songs.filter((item) => item.id !== "draft-song");
      setSongs(next);
      selectKey(next[0]?.id ?? "pinned", { force: true });
      return;
    }
    if (current.id === "draft-playlist") {
      const next = playlists.filter((item) => item.id !== "draft-playlist");
      setPlaylists(next);
      selectKey(next[0]?.id ?? "pinned", { force: true });
      return;
    }
    if (current.id === "draft-listicle") {
      const next = listicles.filter((item) => item.id !== "draft-listicle");
      setListicles(next);
      selectKey(next[0]?.id ?? "pinned", { force: true });
    }
  }

  function duplicateCurrent() {
    if (dirty && !window.confirm("You have unsaved changes. Duplicate this item anyway?")) return;
    const baseTitle = String(current.body.title ?? "").trim();
    const copyTitle = baseTitle ? `${baseTitle} (copy)` : "Copy";
    const copyBody: Record<string, unknown> = {
      ...current.body,
      title: copyTitle,
      date: new Date().toISOString().slice(0, 10),
    };
    if (kind === "post") {
      copyBody.status = "draft";
      const draft: Item = {
        id: "draft-post",
        slug: "",
        seeded: false,
        href: "",
        custom: false,
        body: copyBody,
      };
      setPosts((items) => [draft, ...items.filter((item) => item.id !== "draft-post")]);
      selectKey("draft-post", { force: true });
      setStatus("Duplicated as a new draft. Update the title/slug and click Save.");
      return;
    }
    if (kind === "playlist") {
      copyBody.status = "draft";
      const draft: Item = {
        id: "draft-playlist",
        slug: "",
        seeded: false,
        href: "",
        custom: false,
        body: copyBody,
      };
      setPlaylists((items) => [draft, ...items.filter((item) => item.id !== "draft-playlist")]);
      selectKey("draft-playlist", { force: true });
      setStatus("Duplicated as a new draft playlist. Update the title/slug and click Save.");
      return;
    }
    if (kind === "listicle") {
      const draft: Item = {
        id: "draft-listicle",
        slug: "",
        seeded: false,
        href: "",
        custom: false,
        body: copyBody,
      };
      setListicles((items) => [draft, ...items.filter((item) => item.id !== "draft-listicle")]);
      selectKey("draft-listicle", { force: true });
      setStatus("Duplicated as a new Best Of draft. Update the title/slug and click Save.");
      return;
    }
    if (kind === "song") {
      copyBody.pinDate = new Date().toISOString().slice(0, 10);
      const draft: Item = {
        id: "draft-song",
        slug: "",
        seeded: false,
        href: "/song-of-the-day",
        custom: false,
        body: copyBody,
      };
      setSongs((items) => [...items.filter((item) => item.id !== "draft-song"), draft]);
      selectKey("draft-song", { force: true });
      setStatus("Duplicated as a new Song of the Day draft. Click Save when ready.");
    }
  }

  async function remove() {
    if (current.id.startsWith("draft")) {
      discardDraft();
      return;
    }
    const itemKind = current.id.split(":")[0];
    if (itemKind !== "post" && itemKind !== "song" && itemKind !== "playlist" && itemKind !== "listicle") return;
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
    setDirty(false);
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
    if (itemKind === "listicle") {
      const next = listicles.filter((item) => item.id !== current.id);
      setListicles(next);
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
    if (dirty && !window.confirm("You have unsaved changes. Sign out anyway?")) return;
    await fetch("/api/studio/logout", { method: "POST" });
    window.location.href = "/studio";
  }

  function addPost() {
    if (dirty && !window.confirm("You have unsaved changes. Start a new review anyway?")) return;
    const draft: Item = {
      id: "draft-post",
      slug: "",
      seeded: false,
      href: "",
      custom: false,
      body: {
        title: "",
        dek: "",
        shortDek: "",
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
        status: "published",
        cover: "",
        coverPosition: "",
        venue: "",
        city: "",
        showDate: "",
        opener: "",
        newsKeyDate: "",
        newsLabel: "",
        newsActionUrl: "",
        newsActionLabel: "",
        youtubeId: "",
        image: "",
        imageCredit: "",
        imageLicense: "",
        imageLicenseUrl: "",
        imagePage: "",
      },
    };
    setPosts((items) => [draft, ...items.filter((item) => item.id !== "draft-post")]);
    selectKey("draft-post", { force: true });
  }

  async function findArtistPhoto() {
    const artist = String(current.body.artist ?? "").trim();
    if (!artist) {
      setPhotoNote("Type an artist name above first.");
      return;
    }
    setPhotoBusy(true);
    setPhotoNote("Searching Wikimedia Commons & Openverse...");
    try {
      const response = await fetch(`/api/studio/artist-photo?artist=${encodeURIComponent(artist)}`);
      const data = (await response.json().catch(() => ({}))) as {
        photos?: { src: string; credit: string; license: string; licenseUrl: string; page: string; source: string }[];
        error?: string;
      };
      if (!response.ok) {
        setPhotoMatches([]);
        setPhotoNote(data.error ?? "Could not look up artist photos right now.");
        return;
      }
      const list = Array.isArray(data.photos) ? data.photos : [];
      setPhotoMatches(list);
      if (list.length === 0) {
        setPhotoNote(`No open-licensed photo found for ${artist} yet. You can paste any https:// photo URL above.`);
      } else {
        setPhotoNote(`Found ${list.length} open-licensed ${list.length === 1 ? "photo" : "photos"} for ${artist}. Click one to use it.`);
      }
    } finally {
      setPhotoBusy(false);
    }
  }

  function applyArtistPhoto(photo: { src: string; credit: string; license: string; licenseUrl: string; page: string }) {
    const isCoverCategory =
      String(current.body.category ?? "review") !== "live" &&
      String(current.body.category ?? "review") !== "news";
    replace(
      {
        ...current,
        body: {
          ...current.body,
          ...(isCoverCategory ? { cover: photo.src } : { image: photo.src }),
          imageCredit: photo.credit,
          imageLicense: photo.license,
          imageLicenseUrl: photo.licenseUrl,
          imagePage: photo.page,
        },
      },
      true,
    );
    setPhotoNote("Photo selected. Click Save to publish.");
  }

  function clearArtistPhoto() {
    replace(
      {
        ...current,
        body: {
          ...current.body,
          image: "",
          imageCredit: "",
          imageLicense: "",
          imageLicenseUrl: "",
          imagePage: "",
        },
      },
      true,
    );
    setPhotoNote("");
  }

  async function uploadPostPhoto(file: File | undefined, field: "image" | "cover" | "heroImage" | "src") {
    if (!file) return;
    if (file.size > 8_000_000) {
      setPhotoNote("That file is too big. Use one under 8 MB.");
      return;
    }
    setPhotoBusy(true);
    setPhotoNote("");
    const data = new FormData();
    data.set("slot", "post-photo");
    data.set("file", file);
    const response = await fetch("/api/studio/media", { method: "POST", body: data });
    const result = (await response.json().catch(() => null)) as { error?: string; src?: string } | null;
    setPhotoBusy(false);
    if (!response.ok || !result?.src) {
      setPhotoNote(result?.error ?? "Couldn’t store that photo.");
      return;
    }
    if (field === "image") {
      replace(
        {
          ...current,
          body: {
            ...current.body,
            image: result.src,
            imageCredit: "",
            imageLicense: "",
            imageLicenseUrl: "",
            imagePage: "",
          },
        },
        true,
      );
    } else if (field === "heroImage") {
      replace({ ...current, body: { ...current.body, heroImage: result.src } }, true);
    } else if (field === "src") {
      replace({ ...current, body: { ...current.body, src: result.src } }, true);
    } else {
      replace({ ...current, body: { ...current.body, cover: result.src } }, true);
    }
    setPhotoNote("Photo uploaded. Click Save to put it on the site.");
  }

  async function insertBodyPhoto(file: File | undefined) {
    if (!file) return;
    if (file.size > 8_000_000) {
      setPhotoNote("That file is too big. Use one under 8 MB.");
      return;
    }
    setPhotoBusy(true);
    setPhotoNote("");
    const data = new FormData();
    data.set("slot", "post-photo");
    data.set("file", file);
    const response = await fetch("/api/studio/media", { method: "POST", body: data });
    const result = (await response.json().catch(() => null)) as { error?: string; src?: string } | null;
    setPhotoBusy(false);
    if (!response.ok || !result?.src) {
      setPhotoNote(result?.error ?? "Couldn’t store that photo.");
      return;
    }
    const existing = lines(current.body.paragraphs).trimEnd();
    const snippet = `![Caption](${result.src})`;
    const next = existing ? `${existing}\n\n${snippet}` : snippet;
    replace({ ...current, body: { ...current.body, paragraphs: next } }, true);
    setPhotoNote("Photo added to the end of Body. Move that line anywhere between paragraphs and edit the caption.");
  }

  function insertBodySnippet(snippet: string, note: string) {
    const existing = lines(current.body.paragraphs).trimEnd();
    const next = existing ? `${existing}\n\n${snippet}` : snippet;
    replace({ ...current, body: { ...current.body, paragraphs: next } }, true);
    setPhotoNote(note);
  }

  function insertBodyYoutube() {
    const raw = window.prompt("Paste a YouTube URL or 11-character video ID:");
    if (!raw) return;
    const trimmed = raw.trim();
    let id = "";
    if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) {
      id = trimmed;
    } else {
      const m = trimmed.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
      if (m) id = m[1];
    }
    if (!id) {
      setPhotoNote("Couldn’t read a YouTube video ID from that link.");
      return;
    }
    insertBodySnippet(
      `{{youtube:${id}}}`,
      "YouTube clip added to the end of Body. Move that line anywhere between paragraphs.",
    );
  }

  function addSong() {
    if (dirty && !window.confirm("You have unsaved changes. Start a new song anyway?")) return;
    const draft: Item = {
      id: "draft-song",
      slug: "",
      seeded: false,
      href: "/song-of-the-day",
      custom: false,
      body: {
        title: "",
        artist: "",
        year: "",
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
    selectKey("draft-song", { force: true });
  }

  function addPlaylist() {
    if (dirty && !window.confirm("You have unsaved changes. Start a new playlist anyway?")) return;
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
        status: "published",
        cover: "",
        pull: "",
        paragraphs: "",
        tracks: [],
        keyTracks: [],
      },
    };
    setPlaylists((items) => [draft, ...items.filter((item) => item.id !== "draft-playlist")]);
    selectKey("draft-playlist", { force: true });
  }

  function addListicle() {
    if (dirty && !window.confirm("You have unsaved changes. Start a new Best Of listicle anyway?")) return;
    const draft: Item = {
      id: "draft-listicle",
      slug: "",
      seeded: false,
      href: "",
      custom: false,
      body: {
        title: "",
        dek: "",
        date: new Date().toISOString().slice(0, 10),
        stamp: "BEST OF",
        subtitle: "Melissa Shain",
        trackCount: "",
        spotifyUrl: "",
        appleUrl: "",
        cover: "",
        pull: "",
        paragraphs: "",
        tracks: [],
        keyTracks: [],
      },
    };
    setListicles((items) => [draft, ...items.filter((item) => item.id !== "draft-listicle")]);
    selectKey("draft-listicle", { force: true });
  }

  async function syncPlaylistTracks() {
    const url = String(current.body.spotifyUrl ?? "").trim();
    if (!url) {
      setTrackSyncNote("Paste a Spotify playlist link above first.");
      return;
    }
    setTrackSyncBusy(true);
    setTrackSyncNote("Syncing tracklist from Spotify...");
    try {
      const response = await fetch(`/api/studio/playlist-tracks?url=${encodeURIComponent(url)}`);
      const data = (await response.json().catch(() => ({}))) as {
        tracks?: { rank: number; title: string; artist: string; uri: string; href: string }[];
        trackCount?: number;
        cover?: string | null;
        error?: string;
      };
      if (!response.ok || !Array.isArray(data.tracks) || data.tracks.length === 0) {
        setTrackSyncNote(data.error ?? "Could not pull tracks from Spotify. Make sure the playlist is public.");
        return;
      }
      const nextBody = {
        ...current.body,
        tracks: data.tracks,
        trackCount: data.trackCount ?? data.tracks.length,
        ...(data.cover && !String(current.body.cover ?? "").trim() ? { cover: data.cover } : {}),
      };
      replace({ ...current, body: nextBody }, true);
      setTrackSyncNote(`Synced ${data.tracks.length} tracks from Spotify. Click Save to publish.`);
    } finally {
      setTrackSyncBusy(false);
    }
  }

  const body = current.body;
  const kind = current.id.startsWith("draft-post")
    ? "post"
    : current.id.startsWith("draft-song")
      ? "song"
      : current.id.startsWith("draft-playlist")
        ? "playlist"
        : current.id.startsWith("draft-listicle")
          ? "listicle"
          : current.id.includes(":")
            ? current.id.split(":")[0]
            : current.id;

  const filterTerm = query.trim().toLowerCase();
  const pendingMixes = mixes.filter((mix) => mix.status === "pending").length;
  const deskLinks = [
    { id: "shuffle-grid", label: "Shuffle Grid", badge: "" },
    { id: "leaderboard", label: "Leaderboard", badge: "" },
    { id: "videos", label: "Videos", badge: catalog.videos.custom ? "edited" : "" },
    { id: "media", label: "Media", badge: "" },
    { id: "lyrics", label: "Lyric Bank", badge: bank.length ? String(bank.length) : "" },
    { id: "comments", label: "Comments", badge: comments.length ? String(comments.length) : "" },
    {
      id: "submissions",
      label: "Submissions",
      badge: pendingMixes > 0 ? `${pendingMixes} pending` : nominations.length ? String(nominations.length) : "",
    },
    { id: "subscribers", label: "Subscribers", badge: subscribers.length ? String(subscribers.length) : "" },
  ];
  const filteredDesks = filterTerm
    ? deskLinks.filter((desk) => desk.label.toLowerCase().includes(filterTerm))
    : deskLinks;

  const activeWordText =
    kind === "song"
      ? lines(body.commentary)
      : kind === "post" || kind === "playlist" || kind === "listicle" || kind === "about"
        ? lines(body.paragraphs)
        : "";
  const wordCount = activeWordText.trim() ? activeWordText.trim().split(/\s+/).length : 0;
  const isSavedDraft = (kind === "post" || kind === "playlist") && body.status === "draft";

  return (
    <div className="studio">
      <aside aria-label="Studio navigation">
        <div className="studio-create">
          <button type="button" onClick={addPost}>
            + New Review
          </button>
          <button type="button" onClick={addSong}>
            + New Song of the Day
          </button>
          <button type="button" onClick={addPlaylist}>
            + New Playlist
          </button>
          <button type="button" onClick={addListicle}>
            + New Best Of
          </button>
        </div>
        <input
          className="studio-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Filter articles, songs, mixes..."
          aria-label="Filter Studio items"
        />
        {groups.map((group) => {
          const matched = filterTerm
            ? group.items.filter((item) => {
                const hay = [
                  item.body.title,
                  item.body.artist,
                  item.body.work,
                  item.body.note,
                  item.slug,
                ]
                  .map((v) => String(v ?? "").toLowerCase())
                  .join(" ");
                return hay.includes(filterTerm);
              })
            : group.items;
          if (filterTerm && matched.length === 0) return null;
          const isOpen = Boolean(filterTerm || openGroups[group.label]);
          return (
            <div key={group.label} className="studio-group">
              <button
                type="button"
                className="studio-group-toggle"
                aria-expanded={isOpen}
                onClick={() => toggleGroup(group.label)}
              >
                <span>
                  {group.label} ({matched.length})
                </span>
                <span aria-hidden="true">{isOpen ? "▾" : "▸"}</span>
              </button>
              {isOpen ? (
                <div className="studio-group-items">
                  {matched.map((item) => {
                    const label = studioLabelFor(item, group.label);
                    const draftFlag =
                      item.id.startsWith("draft") || item.body.status === "draft";
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`studio-nav-item${item.id === key ? " is-on" : ""}`}
                        onClick={() => selectKey(item.id)}
                      >
                        <span className="studio-nav-label">
                          {label}
                          {!draftFlag && item.custom ? " · edited" : ""}
                        </span>
                        {draftFlag ? <span className="studio-badge is-draft">Draft</span> : null}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>
          );
        })}
        {filteredDesks.length > 0 ? (
          <div className="studio-group">
            <button
              type="button"
              className="studio-group-toggle"
              aria-expanded={Boolean(filterTerm || openGroups["Readers & Tools"] !== false)}
              onClick={() =>
                setOpenGroups((prev) => ({
                  ...prev,
                  "Readers & Tools": prev["Readers & Tools"] === false ? true : false,
                }))
              }
            >
              <span>Readers &amp; Tools</span>
              <span aria-hidden="true">{filterTerm || openGroups["Readers & Tools"] !== false ? "▾" : "▸"}</span>
            </button>
            {filterTerm || openGroups["Readers & Tools"] !== false ? (
              <div className="studio-group-items">
                {filteredDesks.map((desk) => (
                  <button
                    key={desk.id}
                    type="button"
                    className={`studio-nav-item${key === desk.id ? " is-on" : ""}`}
                    onClick={() => selectKey(desk.id)}
                  >
                    <span className="studio-nav-label">{desk.label}</span>
                    {desk.badge ? (
                      <span className={`studio-badge${desk.badge.includes("pending") ? " is-draft" : ""}`}>
                        {desk.badge}
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
        {trash.length > 0 ? (
          <div className="studio-group">
            <button
              type="button"
              className={`studio-nav-item${key === "trash" ? " is-on" : ""}`}
              onClick={() => selectKey("trash")}
            >
              <span className="studio-nav-label">Trash</span>
              <span className="studio-badge">Deleted ({trash.length})</span>
            </button>
          </div>
        ) : null}
        <div className="studio-signout">
          <button type="button" onClick={signOut}>
            Sign out
          </button>
        </div>
      </aside>
      {key === "trash" ? (
        <div className="video-desk">
          <p className="kicker">Trash</p>
          <h1>Deleted built-in items</h1>
          <p className="hint">
            Deleted articles, playlists, listicles, and songs are off the live site. Restore any built-in item below to bring it back.
          </p>
          {trash.length === 0 ? (
            <p className="hint">Trash is empty.</p>
          ) : (
            <ul className="video-desk-list">
              {trash.map((item) => (
                <li key={item.id} className="studio-actions">
                  <span>
                    <strong>{item.title}</strong> (
                    {item.kind === "post"
                      ? "Article"
                      : item.kind === "playlist"
                        ? "Playlist"
                        : item.kind === "listicle"
                          ? "Best Of"
                          : "Song of the Day"}
                    )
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
      ) : key === "media" ? (
        <MediaDesk />
      ) : key === "shuffle-grid" ? (
        <ShuffleGridDesk />
      ) : key === "leaderboard" ? (
        <LeaderboardDesk />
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
        <div className="studio-sticky-bar">
          <div className="studio-sticky-meta">
            <p className="kicker">{kind === "settings" ? "Site" : kind}</p>
            {isSavedDraft ? <span className="studio-badge is-draft">Draft (hidden)</span> : null}
            {dirty ? <span className="studio-badge is-dirty">Unsaved</span> : null}
            {wordCount > 0 ? (
              <span className="studio-wordcount">
                {wordCount} {wordCount === 1 ? "word" : "words"}
              </span>
            ) : null}
          </div>
          <div className="studio-sticky-actions">
            {current.href && kind === "post" && !current.id.startsWith("draft") ? (
              <a href={`${current.href}?preview=1`} target="_blank" rel="noreferrer">
                {isSavedDraft ? "Preview draft" : "Preview"}
              </a>
            ) : null}
            {current.href && !isSavedDraft && !current.id.startsWith("draft") ? (
              <a href={current.href} target="_blank" rel="noreferrer">
                View live
              </a>
            ) : null}
            <button className="solid" type="submit" disabled={pending} title="Save (Cmd/Ctrl+S)">
              {pending ? "Saving" : isSavedDraft ? "Save draft" : "Save"}
            </button>
          </div>
        </div>
        <h1>{key === "page-copy" ? "Page Intros & Copy" : String(body.title || body.note || "Studio")}</h1>
        {kind === "settings" && key === "page-copy" ? (
          <>
            <p className="hint">
              Edit page kickers, headings, and intros across the site. Clear a line and save to bring the original wording back.
            </p>
            <SiteCopyFields body={body} update={update} />
          </>
        ) : null}
        {kind === "settings" && key !== "page-copy" ? (
          <>
            <div className="service-toggle" role="tablist" aria-label="Site settings sections" style={{ marginBottom: "1rem" }}>
              {(
                [
                  { id: "brand", label: "Brand & Footer" },
                  { id: "banner", label: "Announcement Banner" },
                  { id: "about", label: "About Extras" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={settingsTab === t.id}
                  aria-pressed={settingsTab === t.id}
                  onClick={() => setSettingsTab(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {settingsTab === "brand" ? (
              <>
                <p className="hint">
                  Global lines and avatar shown across the site. Clear a field and save to bring the original back.
                </p>
                <Field label="Masthead slogan" value={String(body.slogan ?? "")} onChange={(value) => update("slogan", value)} placeholder="Your algorithm didn't find this." />
                <Field label="Footer tagline" value={String(body.footerTagline ?? "")} onChange={(value) => update("footerTagline", value)} placeholder="Songs, in the order I put them." />
                <Field label="Footer sign-off" value={String(body.footerSignoff ?? "")} onChange={(value) => update("footerSignoff", value)} placeholder="Melissa Shain · © 2026 No Shuffle" />
                <ImageField
                  label="Author byline avatar"
                  value={String(body.authorAvatar ?? "")}
                  onChange={(value) => update("authorAvatar", value)}
                  slot="author-avatar"
                  preview="avatar"
                />
                <Field label="Follow label" value={String(body.followKicker ?? "")} onChange={(value) => update("followKicker", value)} />
                <Field label="Follow heading" value={String(body.followHeading ?? "")} onChange={(value) => update("followHeading", value)} />
                <Field label="Follow signup line" value={String(body.followBlurb ?? "")} onChange={(value) => update("followBlurb", value)} area />
              </>
            ) : settingsTab === "banner" ? (
              <>
                <div className="studio-field">
                  <label htmlFor={bannerTargetFieldId}>Site-wide announcement banner</label>
                  <select
                    id={bannerTargetFieldId}
                    value={String(body.bannerTarget ?? "")}
                    onChange={(event) => update("bannerTarget", event.target.value)}
                  >
                    <option value="">None (hidden)</option>
                    <optgroup label="Best Of">
                      {listicles.map((item) => (
                        <option key={item.id} value={item.id}>
                          {String(item.body.title || item.slug)} · {String(item.body.date || "")}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Posts">
                      {posts
                        .filter((item) => !item.id.startsWith("draft") && item.body.status !== "draft")
                        .map((item) => (
                          <option key={item.id} value={item.id}>
                            {String(item.body.title || item.slug)} · {String(item.body.date || "")}
                          </option>
                        ))}
                    </optgroup>
                    <optgroup label="Playlists">
                      {playlists
                        .filter((item) => !item.id.startsWith("draft") && item.body.status !== "draft")
                        .map((item) => (
                          <option key={item.id} value={item.id}>
                            {String(item.body.title || item.slug)} · {String(item.body.date || "")}
                          </option>
                        ))}
                    </optgroup>
                  </select>
                  <p className="hint">Shows a slim emerald bar under the header across the whole site. Set to None to hide it.</p>
                </div>
                {String(body.bannerTarget ?? "") ? (
                  <>
                    <Field
                      label="Banner badge (optional)"
                      value={String(body.bannerLabel ?? "")}
                      onChange={(value) => update("bannerLabel", value)}
                      placeholder="2026, LOCKED IN"
                    />
                    <Field
                      label="Banner text (optional override)"
                      value={String(body.bannerText ?? "")}
                      onChange={(value) => update("bannerText", value)}
                      placeholder="Leave blank to use the post or playlist title"
                    />
                  </>
                ) : null}
              </>
            ) : (
              <>
                <p className="hint">
                  Photo, pull quote, and sticker sheet for the About page. Edit the main bio in{" "}
                  <button
                    type="button"
                    className="inline-button"
                    onClick={() => selectKey("about")}
                  >
                    About Page (Bio)
                  </button>
                  .
                </p>
                <ImageField
                  label="About page photo"
                  value={String(body.aboutPhoto ?? "")}
                  onChange={(value) => update("aboutPhoto", value)}
                  slot="about-photo"
                  preview="wide"
                />
                <Field label="About photo alt text" value={String(body.aboutPhotoAlt ?? "")} onChange={(value) => update("aboutPhotoAlt", value)} />
                <Field label="About photo caption" value={String(body.aboutCaption ?? "")} onChange={(value) => update("aboutCaption", value)} area />
                <Field label="About page pull quote" value={String(body.pull ?? "")} onChange={(value) => update("pull", value)} area />
                <Field
                  label="Sticker sheet artists"
                  value={String(body.stickers ?? "")}
                  onChange={(value) => update("stickers", value)}
                  area
                  placeholder="One per line, or separated by commas"
                />
              </>
            )}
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
                    .filter((item) => !item.id.startsWith("draft") && item.body.status !== "draft")
                    .map((item) => (
                      <option key={item.id} value={item.id}>
                        {String(item.body.title || item.slug)} · {String(item.body.date || "")}
                      </option>
                    ))}
                </optgroup>
                <optgroup label="Playlists">
                  {playlists
                    .filter((item) => !item.id.startsWith("draft") && item.body.status !== "draft")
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
            <p className="hint">
              Pick an article, Best Of list, or playlist to turn this into a clickable <strong>Back Catalog</strong> spotlight. Leave it set to None to show a plain pinned photo.
            </p>
            <div className="studio-field">
              <label htmlFor={pinnedTargetFieldId}>Linked article (Back Catalog)</label>
              <select
                id={pinnedTargetFieldId}
                value={String(body.target ?? "")}
                onChange={(event) => update("target", event.target.value)}
              >
                <option value="">None (plain pinned photo)</option>
                <optgroup label="Best Of">
                  {listicles.map((item) => (
                    <option key={item.id} value={item.id}>
                      {String(item.body.title || item.slug)} · {String(item.body.date || "")}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Posts">
                  {posts
                    .filter((item) => !item.id.startsWith("draft") && item.body.status !== "draft")
                    .map((item) => (
                      <option key={item.id} value={item.id}>
                        {String(item.body.title || item.slug)} · {String(item.body.date || "")}
                      </option>
                    ))}
                </optgroup>
                <optgroup label="Playlists">
                  {playlists
                    .filter((item) => !item.id.startsWith("draft") && item.body.status !== "draft")
                    .map((item) => (
                      <option key={item.id} value={item.id}>
                        {String(item.body.title || item.slug)} · {String(item.body.date || "")}
                      </option>
                    ))}
                </optgroup>
              </select>
            </div>
            <Field label="Image URL (optional override)" value={String(body.src ?? "")} onChange={(value) => update("src", value)} />
            <div className="artist-photo-tools">
              <label className="inline-button" htmlFor="pinned-photo-upload">
                {photoBusy ? "Uploading..." : "Upload a photo"}
              </label>
              <input
                id="pinned-photo-upload"
                className="site-file"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  void uploadPostPhoto(file, "src");
                }}
              />
              {String(body.src ?? "").trim() ? (
                <button
                  type="button"
                  className="inline-button"
                  onClick={() => {
                    update("src", "");
                    setPhotoNote("");
                  }}
                >
                  Clear photo
                </button>
              ) : null}
            </div>
            {photoNote ? <p className="hint">{photoNote}</p> : null}
            {/^(https:\/\/|\/api\/site-media\/post-[a-f0-9]{12}$|\/images\/)/.test(String(body.src ?? "").trim()) ? (
              <img className="site-photo-preview" src={String(body.src).trim()} alt="" />
            ) : null}
            <Field label="Caption / note (optional override)" value={String(body.note ?? "")} onChange={(value) => update("note", value)} area />
            <Field label="Photo credit (plain pinned photo only)" value={String(body.credit ?? "")} onChange={(value) => update("credit", value)} />
            <Field label="Credit link (plain pinned photo only)" value={String(body.creditUrl ?? "")} onChange={(value) => update("creditUrl", value)} />
            <Field label="Alt text" value={String(body.alt ?? "")} onChange={(value) => update("alt", value)} />
          </>
        ) : null}
        {kind === "post" ? (
          <>
            <div className="studio-field">
              <label>Status</label>
              <div className="studio-status-toggle" role="group" aria-label="Publish status">
                <button
                  type="button"
                  aria-pressed={body.status !== "draft"}
                  onClick={() => update("status", "published")}
                >
                  Published (live)
                </button>
                <button
                  type="button"
                  aria-pressed={body.status === "draft"}
                  onClick={() => update("status", "draft")}
                >
                  Draft (hidden)
                </button>
              </div>
              <p className="hint">Drafts save in Studio and stay off the live site until you publish.</p>
            </div>
            <Field label="Title" value={String(body.title ?? "")} onChange={(value) => update("title", value)} />
            {current.id === "draft-post" ? (
              <>
                <Field
                  label="URL slug"
                  value={draftSlug}
                  onChange={(value) => {
                    setSlugTouched(true);
                    setDraftSlug(value);
                    setDirty(true);
                  }}
                  placeholder="auto-generated-from-title"
                />
                <p className="hint">Live link: noshuffle.net/reviews/{slugify(draftSlug || String(body.work || body.title || "")) || "new-review"}</p>
              </>
            ) : null}
            <Field label="Dek" value={String(body.dek ?? "")} onChange={(value) => update("dek", value)} area />
            <Field
              label="Short dek (optional, homepage only)"
              value={String(body.shortDek ?? "")}
              onChange={(value) => update("shortDek", value)}
              area
              placeholder="Optional 1-line summary for the homepage Lately row. Leave blank to use the main dek."
            />
            <Field label="Artist" value={String(body.artist ?? "")} onChange={(value) => update("artist", value)} />
            <Field label="Track or record" value={String(body.work ?? "")} onChange={(value) => update("work", value)} />
            <Field label="Date" value={String(body.date ?? "")} onChange={(value) => update("date", value)} />
            <label>
              Category
              <select value={String(body.category ?? "review")} onChange={(event) => update("category", event.target.value)}>
                <option value="review">Review</option>
                <option value="live">Live</option>
                <option value="news">News</option>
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
                <Field
                  label="Photo (optional)"
                  value={String(body.image ?? "")}
                  onChange={(value) => {
                    replace(
                      {
                        ...current,
                        body: {
                          ...current.body,
                          image: value,
                          imageCredit: "",
                          imageLicense: "",
                          imageLicenseUrl: "",
                          imagePage: "",
                        },
                      },
                      true,
                    );
                  }}
                  placeholder="Auto-filled from Wikimedia Commons on save, or paste https://"
                />
                <div className="artist-photo-tools">
                  <button
                    type="button"
                    className="inline-button"
                    onClick={findArtistPhoto}
                    disabled={photoBusy}
                  >
                    {photoBusy ? "Searching..." : "Find Wikimedia photo"}
                  </button>
                  <label className="inline-button" htmlFor="live-photo-upload">
                    {photoBusy ? "Uploading..." : "Upload a photo"}
                  </label>
                  <input
                    id="live-photo-upload"
                    className="site-file"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      event.target.value = "";
                      void uploadPostPhoto(file, "image");
                    }}
                  />
                  {String(body.image ?? "").trim() ? (
                    <button type="button" className="inline-button" onClick={clearArtistPhoto}>
                      Clear photo
                    </button>
                  ) : null}
                </div>
                <p className="hint">
                  {photoNote || "Leave blank to auto-populate an open-licensed artist photo from Wikimedia Commons or Openverse when you save."}
                </p>
                {/^(https:\/\/|\/api\/site-media\/post-[a-f0-9]{12}$)/.test(String(body.image ?? "").trim()) ? (
                  <div className="artist-photo-current">
                    <img className="song-cover-preview" src={String(body.image).trim()} alt="" />
                    <CoverFocalPicker
                      src={String(body.image).trim()}
                      value={String(body.coverPosition ?? "")}
                      onChange={(pos) => update("coverPosition", pos)}
                      defaultPosition="50% 15%"
                    />
                    {String(body.imageCredit ?? "").trim() || String(body.imageLicense ?? "").trim() ? (
                      <p className="hint">
                        {[
                          String(body.imageCredit ?? "").trim() ? `Photo: ${String(body.imageCredit).trim()}` : "",
                          String(body.imageLicense ?? "").trim(),
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    ) : null}
                  </div>
                ) : null}
                <Field
                  label="Photo credit (optional)"
                  value={String(body.imageCredit ?? "")}
                  onChange={(value) => update("imageCredit", value)}
                  placeholder="Photographer name or source"
                />
                <Field
                  label="Photo credit link (optional)"
                  value={String(body.imagePage ?? "")}
                  onChange={(value) => update("imagePage", value)}
                  placeholder="https://... (links the credit)"
                />
                {photoMatches.length > 0 ? (
                  <div className="artist-photo-grid" role="list" aria-label="Open-licensed artist photo matches">
                    {photoMatches.map((photo) => {
                      const active = String(body.image ?? "").trim() === photo.src;
                      return (
                        <button
                          key={photo.page}
                          type="button"
                          className={active ? "artist-photo-pick is-selected" : "artist-photo-pick"}
                          onClick={() => applyArtistPhoto(photo)}
                        >
                          <img src={photo.src} alt={`${String(body.artist ?? "Artist")} (${photo.license})`} />
                          <span>
                            <strong>{photo.credit}</strong>
                            <em>
                              {photo.license} · {photo.source}
                            </em>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : null}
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
                    {LIVE_VERDICTS.map((verdict) => (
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
                    {RECORD_VERDICTS.map((verdict) => (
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
            ) : String(body.category ?? "review") === "news" ? (
              <>
                <Field
                  label="Key date (optional)"
                  value={String(body.newsKeyDate ?? "")}
                  onChange={(value) => update("newsKeyDate", value)}
                  placeholder="Out Oct 16, 2026 or Tickets on sale Fri"
                />
                <Field
                  label="Label or tour (optional)"
                  value={String(body.newsLabel ?? "")}
                  onChange={(value) => update("newsLabel", value)}
                  placeholder="Matador Records or North American Fall Tour"
                />
                <Field
                  label="Action link URL (optional)"
                  value={String(body.newsActionUrl ?? "")}
                  onChange={(value) => update("newsActionUrl", value)}
                  placeholder="https://... (tickets, pre-order, or official announcement)"
                />
                <Field
                  label="Action button label (optional)"
                  value={String(body.newsActionLabel ?? "")}
                  onChange={(value) => update("newsActionLabel", value)}
                  placeholder="Tour dates & tickets"
                />
                <Field
                  label="YouTube video or teaser (optional)"
                  value={String(body.youtubeUrl || body.youtubeId || "")}
                  onChange={(value) => update("youtubeUrl", value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                />
                <Field
                  label="Artist or press photo (optional)"
                  value={String(body.image ?? "")}
                  onChange={(value) => {
                    replace(
                      {
                        ...current,
                        body: {
                          ...current.body,
                          image: value,
                          imageCredit: "",
                          imageLicense: "",
                          imageLicenseUrl: "",
                          imagePage: "",
                        },
                      },
                      true,
                    );
                  }}
                  placeholder="Auto-filled from Spotify, YouTube, or Wikimedia Commons on save"
                />
                <div className="artist-photo-tools">
                  <button
                    type="button"
                    className="inline-button"
                    onClick={findArtistPhoto}
                    disabled={photoBusy}
                  >
                    {photoBusy ? "Searching..." : "Find Wikimedia photo"}
                  </button>
                  <label className="inline-button" htmlFor="news-photo-upload">
                    {photoBusy ? "Uploading..." : "Upload a photo"}
                  </label>
                  <input
                    id="news-photo-upload"
                    className="site-file"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      event.target.value = "";
                      void uploadPostPhoto(file, "image");
                    }}
                  />
                  {String(body.image ?? "").trim() ? (
                    <button type="button" className="inline-button" onClick={clearArtistPhoto}>
                      Clear photo
                    </button>
                  ) : null}
                </div>
                <p className="hint">
                  {photoNote ||
                    "News posts don’t get a verdict stamp. Leave photo blank to use Spotify artwork, YouTube thumbnail, or auto-fill an open-licensed artist photo on save."}
                </p>
                {/^(https:\/\/|\/api\/site-media\/post-[a-f0-9]{12}$)/.test(String(body.image ?? "").trim()) ? (
                  <div className="artist-photo-current">
                    <img className="song-cover-preview" src={String(body.image).trim()} alt="" />
                    <CoverFocalPicker
                      src={String(body.image).trim()}
                      value={String(body.coverPosition ?? "")}
                      onChange={(pos) => update("coverPosition", pos)}
                      defaultPosition="50% 50%"
                    />
                    {String(body.imageCredit ?? "").trim() || String(body.imageLicense ?? "").trim() ? (
                      <p className="hint">
                        {[
                          String(body.imageCredit ?? "").trim() ? `Photo: ${String(body.imageCredit).trim()}` : "",
                          String(body.imageLicense ?? "").trim(),
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    ) : null}
                  </div>
                ) : null}
                <Field
                  label="Photo credit (optional)"
                  value={String(body.imageCredit ?? "")}
                  onChange={(value) => update("imageCredit", value)}
                  placeholder="Photographer name or source"
                />
                <Field
                  label="Photo credit link (optional)"
                  value={String(body.imagePage ?? "")}
                  onChange={(value) => update("imagePage", value)}
                  placeholder="https://... (links the credit)"
                />
                {photoMatches.length > 0 ? (
                  <div className="artist-photo-grid" role="list" aria-label="Open-licensed artist photo matches">
                    {photoMatches.map((photo) => {
                      const active = String(body.image ?? "").trim() === photo.src;
                      return (
                        <button
                          key={photo.page}
                          type="button"
                          className={active ? "artist-photo-pick is-selected" : "artist-photo-pick"}
                          onClick={() => applyArtistPhoto(photo)}
                        >
                          <img src={photo.src} alt={`${String(body.artist ?? "Artist")} (${photo.license})`} />
                          <span>
                            <strong>{photo.credit}</strong>
                            <em>
                              {photo.license} · {photo.source}
                            </em>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </>
            ) : (
              <p className="hint">Essays and opinions don’t get a verdict stamp.</p>
            )}
            <Field label="Tags" value={Array.isArray(body.tags) ? body.tags.join(", ") : String(body.tags ?? "")} onChange={(value) => update("tags", value)} />
            <Field
              label={
                String(body.category ?? "review") === "live"
                  ? "Spotify link (setlist playlist, track, or album)"
                  : String(body.category ?? "review") === "news"
                    ? "Spotify link (lead single, album, or playlist - optional)"
                    : "Spotify link"
              }
              value={String(body.spotifyUrl ?? "")}
              onChange={(value) => update("spotifyUrl", value)}
              placeholder={
                String(body.category ?? "review") === "live"
                  ? "https://open.spotify.com/playlist/..."
                  : "https://open.spotify.com/track/... or /album/..."
              }
            />
            <Field
              label="Apple Music link (optional)"
              value={String(body.appleUrl ?? "")}
              onChange={(value) => update("appleUrl", value)}
              placeholder={
                String(body.category ?? "review") === "live"
                  ? "https://music.apple.com/us/playlist/... (optional)"
                  : "Auto-matched on save (or paste music.apple.com URL)"
              }
            />
            <Field
              label="Bandcamp link (optional)"
              value={String(body.bandcampUrl ?? "")}
              onChange={(value) => update("bandcampUrl", value)}
              placeholder="https://artist.bandcamp.com/..."
            />
            {String(body.category ?? "review") !== "live" && String(body.category ?? "review") !== "news" ? (
              <>
                <Field
                  label="Artwork or photo (optional)"
                  value={String(body.cover ?? "")}
                  onChange={(value) => update("cover", value)}
                  placeholder="Auto-filled from Spotify on save, or upload a photo"
                />
                <div className="artist-photo-tools">
                  <button
                    type="button"
                    className="inline-button"
                    onClick={findArtistPhoto}
                    disabled={photoBusy}
                  >
                    {photoBusy ? "Searching..." : "Find Wikimedia photo"}
                  </button>
                  <label className="inline-button" htmlFor="post-cover-upload">
                    {photoBusy ? "Uploading..." : "Upload a photo"}
                  </label>
                  <input
                    id="post-cover-upload"
                    className="site-file"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      event.target.value = "";
                      void uploadPostPhoto(file, "cover");
                    }}
                  />
                  {String(body.cover ?? "").trim() ? (
                    <button
                      type="button"
                      className="inline-button"
                      onClick={() => {
                        replace(
                          {
                            ...current,
                            body: {
                              ...current.body,
                              cover: "",
                              imageCredit: "",
                              imageLicense: "",
                              imageLicenseUrl: "",
                              imagePage: "",
                            },
                          },
                          true,
                        );
                        setPhotoNote("");
                      }}
                    >
                      Clear photo
                    </button>
                  ) : null}
                </div>
                <p className="hint">
                  {photoNote || "Leave Artwork or Apple Music blank to auto-fill from Spotify when you save, search Wikimedia Commons, or upload your own photo."}
                </p>
                {/^(https:\/\/|\/api\/site-media\/post-[a-f0-9]{12}$)/.test(String(body.cover ?? "").trim()) ? (
                  <>
                    <img className="song-cover-preview" src={String(body.cover).trim()} alt="" />
                    {String(body.category ?? "review") !== "review" ? (
                      <CoverFocalPicker
                        src={String(body.cover).trim()}
                        value={String(body.coverPosition ?? "")}
                        onChange={(pos) => update("coverPosition", pos)}
                        defaultPosition="50% 50%"
                      />
                    ) : null}
                  </>
                ) : null}
                <Field
                  label="Photo credit (optional)"
                  value={String(body.imageCredit ?? "")}
                  onChange={(value) => update("imageCredit", value)}
                  placeholder="Photographer name or source"
                />
                <Field
                  label="Photo credit link (optional)"
                  value={String(body.imagePage ?? "")}
                  onChange={(value) => update("imagePage", value)}
                  placeholder="https://... (links the credit)"
                />
                {photoMatches.length > 0 ? (
                  <div className="artist-photo-grid" role="list" aria-label="Open-licensed artist photo matches">
                    {photoMatches.map((photo) => {
                      const active = String(body.cover ?? "").trim() === photo.src;
                      return (
                        <button
                          key={photo.page}
                          type="button"
                          className={active ? "artist-photo-pick is-selected" : "artist-photo-pick"}
                          onClick={() => applyArtistPhoto(photo)}
                        >
                          <img src={photo.src} alt={`${String(body.artist ?? "Artist")} (${photo.license})`} />
                          <span>
                            <strong>{photo.credit}</strong>
                            <em>
                              {photo.license} · {photo.source}
                            </em>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </>
            ) : null}
            <Field
              label="Large hero photo on top (optional)"
              value={String(body.heroImage ?? "")}
              onChange={(value) => update("heroImage", value)}
              placeholder="Leave blank for no banner, or upload a photo"
            />
            <div className="artist-photo-tools">
              <label className="inline-button" htmlFor="post-hero-upload">
                {photoBusy ? "Uploading..." : "Upload hero photo"}
              </label>
              <input
                id="post-hero-upload"
                className="site-file"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  void uploadPostPhoto(file, "heroImage");
                }}
              />
              {String(body.heroImage ?? "").trim() ? (
                <button
                  type="button"
                  className="inline-button"
                  onClick={() => {
                    replace({ ...current, body: { ...current.body, heroImage: "", heroCaption: "" } }, true);
                    setPhotoNote("");
                  }}
                >
                  Clear hero photo
                </button>
              ) : null}
            </div>
            {/^(https:\/\/|\/api\/site-media\/post-[a-f0-9]{12}$)/.test(String(body.heroImage ?? "").trim()) ? (
              <img className="site-photo-preview" src={String(body.heroImage).trim()} alt="" />
            ) : null}
            <Field
              label="Hero caption (optional)"
              value={String(body.heroCaption ?? "")}
              onChange={(value) => update("heroCaption", value)}
              placeholder="Shown underneath the large hero photo"
            />
            <div
              className="artist-photo-tools"
              style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.75rem 1.5rem", margin: "0.5rem 0 1rem" }}
            >
              <label
                className="studio-check"
                style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem", cursor: "pointer", margin: 0 }}
              >
                <input
                  type="checkbox"
                  checked={Boolean(body.featureLayout)}
                  style={{ width: "auto", margin: 0 }}
                  onChange={(event) =>
                    replace({ ...current, body: { ...current.body, featureLayout: event.target.checked } }, true)
                  }
                />
                <span>Feature layout (centered headline, wider hero photo)</span>
              </label>
              <label
                className="studio-check"
                style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem", cursor: "pointer", margin: 0 }}
              >
                <input
                  type="checkbox"
                  checked={Boolean(body.dropCap)}
                  style={{ width: "auto", margin: 0 }}
                  onChange={(event) =>
                    replace({ ...current, body: { ...current.body, dropCap: event.target.checked } }, true)
                  }
                />
                <span>Drop cap on first paragraph</span>
              </label>
            </div>
            <Field label="Pull quote" value={String(body.quote ?? "")} onChange={(value) => update("quote", value)} area />
            <p className="hint">Shown after paragraph 1. Or leave blank and put <code>&gt; quote</code> anywhere in Body.</p>
            <Field
              label="Body"
              value={lines(body.paragraphs)}
              onChange={(value) => update("paragraphs", value)}
              area
              links
            />
            <div className="artist-photo-tools">
              <label className="inline-button" htmlFor="post-body-photo-upload">
                {photoBusy ? "Uploading..." : "Insert photo into body"}
              </label>
              <input
                id="post-body-photo-upload"
                className="site-file"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  void insertBodyPhoto(file);
                }}
              />
              <button
                type="button"
                className="inline-button"
                onClick={() => insertBodySnippet("## Subheading", "Subheading added to the end of Body. Move it where you want.")}
              >
                Insert subheading
              </button>
              <button
                type="button"
                className="inline-button"
                onClick={() => insertBodySnippet("> Pull quote", "Pull quote added to the end of Body. Move it where you want.")}
              >
                Insert pull quote
              </button>
              <button
                type="button"
                className="inline-button"
                onClick={() =>
                  insertBodySnippet(
                    ">> Quote text here | Artist or source",
                    "Source quote added to the end of Body. Edit the text and attribution (or delete the | part for none).",
                  )
                }
              >
                Insert source quote
              </button>
              <button
                type="button"
                className="inline-button"
                onClick={insertBodyYoutube}
              >
                Insert YouTube clip
              </button>
            </div>
            <p className="hint">
              Body supports <code>## Subheading</code>, <code>&gt; Pull quote</code>, <code>&gt;&gt; Source quote | Attribution</code>, <code>![Caption](url)</code>, and <code>{`{{youtube:ID}}`}</code> on their own lines.
            </p>
          </>
        ) : null}
        {kind === "song" ? (
          <>
            <Field label="Title" value={String(body.title ?? "")} onChange={(value) => update("title", value)} />
            <Field label="Artist" value={String(body.artist ?? "")} onChange={(value) => update("artist", value)} />
            <Field
              label="Release year (optional)"
              value={String(body.year ?? "")}
              onChange={(value) => update("year", value)}
              placeholder="e.g. 2006 (leave blank to hide)"
            />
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
              placeholder="Auto-filled from Spotify on save, or upload a cover"
            />
            <div className="artist-photo-tools">
              <label className="inline-button" htmlFor="song-cover-upload">
                {photoBusy ? "Uploading..." : "Upload a cover"}
              </label>
              <input
                id="song-cover-upload"
                className="site-file"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  void uploadPostPhoto(file, "cover");
                }}
              />
              {String(body.cover ?? "").trim() ? (
                <button
                  type="button"
                  className="inline-button"
                  onClick={() => {
                    update("cover", "");
                    setPhotoNote("");
                  }}
                >
                  Clear cover
                </button>
              ) : null}
            </div>
            <p className="hint">{photoNote || "Leave Artwork or Apple Music blank to auto-fill when you save, or upload your own cover."}</p>
            {/^(https:\/\/|\/api\/site-media\/post-[a-f0-9]{12}$)/.test(String(body.cover ?? "").trim()) ? (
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
            <Field label="Title" value={String(body.title ?? "")} onChange={(value) => update("title", value)} />
            {current.id === "draft-listicle" ? (
              <>
                <Field
                  label="URL slug"
                  value={draftSlug}
                  onChange={(value) => {
                    setSlugTouched(true);
                    setDraftSlug(value);
                    setDirty(true);
                  }}
                  placeholder="auto-generated-from-title"
                />
                <p className="hint">Live link: noshuffle.net/listicles/{slugify(draftSlug || String(body.title || "")) || "new-best-of"}</p>
              </>
            ) : null}
            <Field label="Dek" value={String(body.dek ?? "")} onChange={(value) => update("dek", value)} area />
            <Field label="Date" value={String(body.date ?? "")} onChange={(value) => update("date", value)} placeholder="YYYY-MM-DD" />
            <Field label="Stamp" value={String(body.stamp ?? "")} onChange={(value) => update("stamp", value)} placeholder="BEST OF" />
            <Field label="Subtitle" value={String(body.subtitle ?? "")} onChange={(value) => update("subtitle", value)} placeholder="Melissa Shain" />
            <Field
              label="Track count (optional)"
              value={body.trackCount ? String(body.trackCount) : ""}
              onChange={(value) => update("trackCount", value)}
              placeholder="Leave blank to use synced track count"
            />
            <Field
              label="Spotify playlist link"
              value={String(body.spotifyUrl ?? "")}
              onChange={(value) => update("spotifyUrl", value)}
              placeholder="https://open.spotify.com/playlist/..."
            />
            {(() => {
              const syncedTracks = Array.isArray(body.tracks)
                ? (body.tracks as { rank?: number; title?: string; artist?: string }[])
                : [];
              return (
                <div className="studio-track-sync">
                  <div className="artist-photo-tools">
                    <button
                      type="button"
                      className="inline-button"
                      onClick={syncPlaylistTracks}
                      disabled={trackSyncBusy}
                    >
                      {trackSyncBusy ? "Syncing..." : "Sync tracklist from Spotify"}
                    </button>
                    {syncedTracks.length > 0 ? (
                      <span className="studio-track-count">
                        {syncedTracks.length} {syncedTracks.length === 1 ? "track" : "tracks"} synced
                      </span>
                    ) : null}
                  </div>
                  <p className="hint">
                    {trackSyncNote ||
                      (syncedTracks.length > 0
                        ? "Searchable tracklist is ready. Click Sync anytime you update the playlist in Spotify."
                        : "Auto-syncs the searchable tracklist from Spotify when you save (up to 100 tracks).")}
                  </p>
                  {syncedTracks.length > 0 ? (
                    <details className="studio-track-preview">
                      <summary>Preview synced tracklist ({syncedTracks.length})</summary>
                      <ol>
                        {syncedTracks.map((track, idx) => (
                          <li key={`${track.rank ?? idx + 1}-${track.title ?? ""}-${idx}`}>
                            <strong>{track.title || "Untitled"}</strong>
                            {track.artist ? <span> · {track.artist}</span> : null}
                          </li>
                        ))}
                      </ol>
                    </details>
                  ) : null}
                </div>
              );
            })()}
            <Field
              label="Apple Music playlist link (optional)"
              value={String(body.appleUrl ?? "")}
              onChange={(value) => update("appleUrl", value)}
              placeholder="https://music.apple.com/us/playlist/..."
            />
            <Field
              label="Cover artwork URL (optional)"
              value={String(body.cover ?? "")}
              onChange={(value) => update("cover", value)}
              placeholder="Auto-filled from Spotify on save, or upload a cover"
            />
            <div className="artist-photo-tools">
              <label className="inline-button" htmlFor="listicle-cover-upload">
                {photoBusy ? "Uploading..." : "Upload a cover"}
              </label>
              <input
                id="listicle-cover-upload"
                className="site-file"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  void uploadPostPhoto(file, "cover");
                }}
              />
              {String(body.cover ?? "").trim() ? (
                <button
                  type="button"
                  className="inline-button"
                  onClick={() => {
                    update("cover", "");
                    setPhotoNote("");
                  }}
                >
                  Clear cover
                </button>
              ) : null}
            </div>
            <p className="hint">
              {photoNote || "Leave blank to pull the playlist cover from Spotify when you save, or upload your own."}
            </p>
            {/^(https:\/\/|\/api\/site-media\/post-[a-f0-9]{12}$)/.test(String(body.cover ?? "").trim()) ? (
              <img className="song-cover-preview" src={String(body.cover).trim()} alt="" />
            ) : null}
            <Field label="Pull quote" value={String(body.pull ?? "")} onChange={(value) => update("pull", value)} area />
            <Field
              label="Notes"
              value={lines(body.paragraphs)}
              onChange={(value) => update("paragraphs", value)}
              area
              links
            />
            {(() => {
              const keyRows = Array.isArray(body.keyTracks)
                ? (body.keyTracks as KeyTrackRow[])
                : [];
              const syncedTracks = Array.isArray(body.tracks)
                ? (body.tracks as { rank?: number; title?: string; artist?: string }[])
                : [];

              function setRow(idx: number, patch: Partial<KeyTrackRow>) {
                const next = keyRows.map((row, i) => (i === idx ? { ...row, ...patch } : row));
                update("keyTracks", next);
              }

              function removeRow(idx: number) {
                update("keyTracks", keyRows.filter((_, i) => i !== idx));
              }

              function addRow() {
                update("keyTracks", [...keyRows, { position: 1, note: "" }]);
              }

              return (
                <fieldset className="side-tag-field" style={{ marginTop: "1rem" }}>
                  <legend>Key Tracks (optional)</legend>
                  <p className="hint" style={{ marginTop: 0 }}>
                    Highlight 3–5 songs in a pullout box above the tracklist. Uses the 1-based track number from Spotify.
                  </p>
                  {keyRows.map((row, idx) => {
                    const matched = syncedTracks[(Number(row.position) || 0) - 1];
                    return (
                      <div
                        key={idx}
                        style={{
                          display: "grid",
                          gridTemplateColumns: "90px 1fr auto",
                          gap: "0.5rem",
                          alignItems: "start",
                          marginBottom: "0.65rem",
                        }}
                      >
                        <input
                          type="number"
                          min={1}
                          value={row.position || ""}
                          aria-label={`Key track ${idx + 1} number`}
                          placeholder="#"
                          onChange={(e) => setRow(idx, { position: Number(e.target.value) || 0 })}
                        />
                        <div>
                          <textarea
                            rows={2}
                            value={row.note}
                            aria-label={`Key track ${idx + 1} note`}
                            placeholder="1-sentence note on why this track is here"
                            onChange={(e) => setRow(idx, { note: e.target.value })}
                          />
                          {matched ? (
                            <p className="hint" style={{ margin: "0.2rem 0 0" }}>
                              #{row.position}: {matched.title || "Untitled"}
                              {matched.artist ? ` — ${matched.artist}` : ""}
                            </p>
                          ) : null}
                        </div>
                        <button type="button" className="inline-button" onClick={() => removeRow(idx)}>
                          Remove
                        </button>
                      </div>
                    );
                  })}
                  <button type="button" className="inline-button" onClick={addRow}>
                    + Add key track
                  </button>
                </fieldset>
              );
            })()}
          </>
        ) : null}
        {kind === "playlist" ? (
          <>
            <div className="studio-field">
              <label>Status</label>
              <div className="studio-status-toggle" role="group" aria-label="Publish status">
                <button
                  type="button"
                  aria-pressed={body.status !== "draft"}
                  onClick={() => update("status", "published")}
                >
                  Published (live)
                </button>
                <button
                  type="button"
                  aria-pressed={body.status === "draft"}
                  onClick={() => update("status", "draft")}
                >
                  Draft (hidden)
                </button>
              </div>
              <p className="hint">Drafts save in Studio and stay off the live site until you publish.</p>
            </div>
            <Field label="Title" value={String(body.title ?? "")} onChange={(value) => update("title", value)} />
            {current.id === "draft-playlist" ? (
              <>
                <Field
                  label="URL slug"
                  value={draftSlug}
                  onChange={(value) => {
                    setSlugTouched(true);
                    setDraftSlug(value);
                    setDirty(true);
                  }}
                  placeholder="auto-generated-from-title"
                />
                <p className="hint">Live link: noshuffle.net/playlists/{slugify(draftSlug || String(body.title || "")) || "new-playlist"}</p>
              </>
            ) : null}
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
            {(() => {
              const syncedTracks = Array.isArray(body.tracks)
                ? (body.tracks as { rank?: number; title?: string; artist?: string }[])
                : [];
              return (
                <div className="studio-track-sync">
                  <div className="artist-photo-tools">
                    <button
                      type="button"
                      className="inline-button"
                      onClick={syncPlaylistTracks}
                      disabled={trackSyncBusy}
                    >
                      {trackSyncBusy ? "Syncing..." : "Sync tracklist from Spotify"}
                    </button>
                    {syncedTracks.length > 0 ? (
                      <span className="studio-track-count">
                        {syncedTracks.length} {syncedTracks.length === 1 ? "track" : "tracks"} synced
                      </span>
                    ) : null}
                  </div>
                  <p className="hint">
                    {trackSyncNote ||
                      (syncedTracks.length > 0
                        ? "Searchable tracklist is ready. Click Sync anytime you update the playlist in Spotify."
                        : "Auto-syncs the searchable tracklist from Spotify when you save (up to 100 tracks).")}
                  </p>
                  {syncedTracks.length > 0 ? (
                    <details className="studio-track-preview">
                      <summary>Preview synced tracklist ({syncedTracks.length})</summary>
                      <ol>
                        {syncedTracks.map((track, idx) => (
                          <li key={`${track.rank ?? idx + 1}-${track.title ?? ""}-${idx}`}>
                            <strong>{track.title || "Untitled"}</strong>
                            {track.artist ? <span> · {track.artist}</span> : null}
                          </li>
                        ))}
                      </ol>
                    </details>
                  ) : null}
                </div>
              );
            })()}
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
              placeholder="Auto-filled from Spotify on save, or upload a cover"
            />
            <div className="artist-photo-tools">
              <label className="inline-button" htmlFor="playlist-cover-upload">
                {photoBusy ? "Uploading..." : "Upload a cover"}
              </label>
              <input
                id="playlist-cover-upload"
                className="site-file"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  void uploadPostPhoto(file, "cover");
                }}
              />
              {String(body.cover ?? "").trim() ? (
                <button
                  type="button"
                  className="inline-button"
                  onClick={() => {
                    update("cover", "");
                    setPhotoNote("");
                  }}
                >
                  Clear cover
                </button>
              ) : null}
            </div>
            <p className="hint">
              {photoNote || "Leave blank to pull the playlist cover from Spotify when you save, or upload your own."}
            </p>
            {/^(https:\/\/|\/api\/site-media\/post-[a-f0-9]{12}$)/.test(String(body.cover ?? "").trim()) ? (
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
            {(() => {
              const keyRows = Array.isArray(body.keyTracks)
                ? (body.keyTracks as KeyTrackRow[])
                : [];
              const syncedTracks = Array.isArray(body.tracks)
                ? (body.tracks as { rank?: number; title?: string; artist?: string }[])
                : [];

              function setRow(idx: number, patch: Partial<KeyTrackRow>) {
                const next = keyRows.map((row, i) => (i === idx ? { ...row, ...patch } : row));
                update("keyTracks", next);
              }

              function removeRow(idx: number) {
                update("keyTracks", keyRows.filter((_, i) => i !== idx));
              }

              function addRow() {
                update("keyTracks", [...keyRows, { position: 1, note: "" }]);
              }

              return (
                <fieldset className="side-tag-field" style={{ marginTop: "1rem" }}>
                  <legend>Key Tracks (optional)</legend>
                  <p className="hint" style={{ marginTop: 0 }}>
                    Highlight 3–5 songs in a pullout box above the tracklist. Uses the 1-based track number from Spotify.
                  </p>
                  {keyRows.map((row, idx) => {
                    const matched = syncedTracks[(Number(row.position) || 0) - 1];
                    return (
                      <div
                        key={idx}
                        style={{
                          display: "grid",
                          gridTemplateColumns: "90px 1fr auto",
                          gap: "0.5rem",
                          alignItems: "start",
                          marginBottom: "0.65rem",
                        }}
                      >
                        <input
                          type="number"
                          min={1}
                          value={row.position || ""}
                          aria-label={`Key track ${idx + 1} number`}
                          placeholder="#"
                          onChange={(e) => setRow(idx, { position: Number(e.target.value) || 0 })}
                        />
                        <div>
                          <textarea
                            rows={2}
                            value={row.note}
                            aria-label={`Key track ${idx + 1} note`}
                            placeholder="1-sentence note on why this track is here"
                            onChange={(e) => setRow(idx, { note: e.target.value })}
                          />
                          {matched ? (
                            <p className="hint" style={{ margin: "0.2rem 0 0" }}>
                              #{row.position}: {matched.title || "Untitled"}
                              {matched.artist ? ` — ${matched.artist}` : ""}
                            </p>
                          ) : null}
                        </div>
                        <button type="button" className="inline-button" onClick={() => removeRow(idx)}>
                          Remove
                        </button>
                      </div>
                    );
                  })}
                  <button type="button" className="inline-button" onClick={addRow}>
                    + Add key track
                  </button>
                </fieldset>
              );
            })()}
          </>
        ) : null}
        {kind === "about" ? (
          <>
            <p className="hint">
              This is the bio. Need the photo, caption, pull quote, or sticker sheet?{" "}
              <button
                type="button"
                className="inline-button"
                onClick={() => {
                  setSettingsTab("about");
                  selectKey("settings");
                }}
              >
                Open About Extras →
              </button>
            </p>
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
            {pending ? "Saving" : isSavedDraft ? "Save draft" : "Save"}
          </button>
          {(kind === "post" || kind === "song" || kind === "playlist" || kind === "listicle") && !current.id.startsWith("draft") ? (
            <button type="button" onClick={duplicateCurrent} disabled={pending}>
              Duplicate
            </button>
          ) : null}
          {current.id.startsWith("draft") ? (
            <button type="button" onClick={discardDraft} disabled={pending}>
              Discard draft
            </button>
          ) : null}
          {!current.id.startsWith("draft") && (revisions.length > 0 || (current.seeded && current.custom)) ? (
            <select
              className="studio-history-select"
              aria-label="Version history"
              value=""
              disabled={pending}
              onChange={(event) => {
                const chosen = event.target.value;
                event.target.value = "";
                applyRevision(chosen);
              }}
            >
              <option value="">
                {revisions.length > 0 ? `Version history (${revisions.length} saved)` : "Version history"}
              </option>
              {revisions.map((rev) => {
                const snippet = String(rev.body.title || rev.body.note || "").trim().slice(0, 32);
                return (
                  <option key={rev.id} value={rev.id}>
                    {formatRevisionTime(rev.savedAt)}
                    {snippet ? ` · ${snippet}` : ""}
                  </option>
                );
              })}
              {current.seeded && current.custom ? (
                <option value="__builtin__">Original built-in version</option>
              ) : null}
            </select>
          ) : null}
          {(kind === "post" || kind === "song" || kind === "playlist" || kind === "listicle") && !current.id.startsWith("draft") ? (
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
          {current.href && kind === "post" && !current.id.startsWith("draft") ? (
            <a href={`${current.href}?preview=1`} target="_blank" rel="noreferrer">
              {isSavedDraft ? "Preview draft" : "Preview"}
            </a>
          ) : null}
          {current.href && !isSavedDraft && !current.id.startsWith("draft") ? (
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

function wrapSelection(value: string, start: number, end: number, marker: string, fallback: string) {
  const selected = value.slice(start, end);
  const len = marker.length;
  if (
    selected &&
    start >= len &&
    value.slice(start - len, start) === marker &&
    value.slice(end, end + len) === marker
  ) {
    const next = `${value.slice(0, start - len)}${selected}${value.slice(end + len)}`;
    return { next, from: start - len, to: end - len };
  }
  if (selected.length > len * 2 && selected.startsWith(marker) && selected.endsWith(marker)) {
    const inner = selected.slice(len, selected.length - len);
    const next = `${value.slice(0, start)}${inner}${value.slice(end)}`;
    return { next, from: start, to: start + inner.length };
  }
  const inner = selected || fallback;
  const next = `${value.slice(0, start)}${marker}${inner}${marker}${value.slice(end)}`;
  return { next, from: start + len, to: start + len + inner.length };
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

function placeList(value: string, start: number, end: number) {
  const lineStart = value.lastIndexOf("\n", Math.max(0, start - 1)) + 1;
  const rawLineEnd = value.indexOf("\n", end);
  const lineEnd = rawLineEnd === -1 ? value.length : rawLineEnd;
  const segment = value.slice(lineStart, lineEnd);
  const rows = segment.split("\n");
  const allBulleted = rows.every((line) => !line.trim() || /^-\s+/.test(line.trim()));
  const updated = rows
    .map((line) => {
      if (!line.trim()) return line;
      if (allBulleted) return line.replace(/^(\s*)-\s+/, "$1");
      return `- ${line.trim()}`;
    })
    .join("\n");
  const next = `${value.slice(0, lineStart)}${updated}${value.slice(lineEnd)}`;
  return { next, from: lineStart, to: lineStart + updated.length };
}

function placeHeading(value: string, start: number, end: number, prefix: string) {
  const lineStart = value.lastIndexOf("\n", Math.max(0, start - 1)) + 1;
  const rawLineEnd = value.indexOf("\n", end);
  const lineEnd = rawLineEnd === -1 ? value.length : rawLineEnd;
  const line = value.slice(lineStart, lineEnd);
  const cleaned = line.replace(/^#{1,3}\s+/, "");
  const updated = line.startsWith(`${prefix} `) ? cleaned : `${prefix} ${cleaned}`;
  const next = `${value.slice(0, lineStart)}${updated}${value.slice(lineEnd)}`;
  return { next, from: lineStart + updated.length, to: lineStart + updated.length };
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
  const [preview, setPreview] = useState(false);

  const isLongCopy = label === "Body" || label === "About" || label === "Notes";

  function applyEdit(placed: { next: string; from: number; to: number }) {
    setPreview(false);
    onChange(placed.next);
    requestAnimationFrame(() => {
      const next = areaRef.current;
      if (!next) return;
      next.focus();
      next.setSelectionRange(placed.from, placed.to);
    });
  }

  function format(marker: string, fallback: string) {
    const node = areaRef.current;
    const start = node?.selectionStart ?? value.length;
    const end = node?.selectionEnd ?? start;
    applyEdit(wrapSelection(value, start, end, marker, fallback));
  }

  function addHeading(prefix: string) {
    const node = areaRef.current;
    const start = node?.selectionStart ?? value.length;
    const end = node?.selectionEnd ?? start;
    applyEdit(placeHeading(value, start, end, prefix));
  }

  function addLink() {
    const node = areaRef.current;
    const start = node?.selectionStart ?? value.length;
    const end = node?.selectionEnd ?? start;
    applyEdit(placeLink(value, start, end));
  }

  function addList() {
    const node = areaRef.current;
    const start = node?.selectionStart ?? value.length;
    const end = node?.selectionEnd ?? start;
    applyEdit(placeList(value, start, end));
  }

  function onAreaKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (!links || !(event.metaKey || event.ctrlKey)) return;
    const key = event.key.toLowerCase();
    if (key === "b") {
      event.preventDefault();
      format("**", "bold text");
    } else if (key === "i") {
      event.preventDefault();
      format("*", "italic text");
    } else if (key === "k") {
      event.preventDefault();
      addLink();
    }
  }

  const previewParagraphs = splitLines(value);

  return (
    <div className="studio-field">
      <label htmlFor={id}>{label}</label>
      {links ? (
        <div className="link-tools">
          <div className="fmt-toolbar" role="toolbar" aria-label={`Format ${label}`}>
            <button type="button" className="fmt-btn" title="Bold (Cmd/Ctrl+B)" onClick={() => format("**", "bold text")}>
              <strong>B</strong>
            </button>
            <button type="button" className="fmt-btn" title="Italic (Cmd/Ctrl+I)" onClick={() => format("*", "italic text")}>
              <em>I</em>
            </button>
            <button type="button" className="fmt-btn" title="Strikethrough" onClick={() => format("~~", "struck text")}>
              <del>S</del>
            </button>
            <button type="button" className="fmt-btn" title="Subheading (##)" onClick={() => addHeading("##")}>
              H2
            </button>
            <button type="button" className="fmt-btn" title="Smaller heading (###)" onClick={() => addHeading("###")}>
              H3
            </button>
            <button type="button" className="fmt-btn" title="Bullet list (great for tour dates & tracklists)" onClick={addList}>
              - List
            </button>
            <button type="button" className="link-add" title="Add link (Cmd/Ctrl+K)" onClick={addLink}>
              Link
            </button>
            <button
              type="button"
              className={`fmt-btn${preview ? " is-active" : ""}`}
              aria-pressed={preview}
              onClick={() => setPreview((on) => !on)}
            >
              {preview ? "Edit" : "Preview"}
            </button>
          </div>
          <p className="hint">Highlight text for Bold, Italic, Strike, H2/H3, List, or Link.</p>
        </div>
      ) : null}
      {area ? (
        links && preview ? (
          <div className="prose studio-preview" style={{ minHeight: isLongCopy ? "520px" : undefined }}>
            {previewParagraphs.length ? (
              <ProseBlocks blocks={previewParagraphs.map((text) => ({ type: "p", text }))} />
            ) : (
              <p className="hint">Nothing written yet.</p>
            )}
          </div>
        ) : (
          <textarea
            ref={areaRef}
            id={id}
            value={value}
            placeholder={placeholder}
            onKeyDown={onAreaKeyDown}
            onChange={(event) => onChange(event.target.value)}
            rows={label === "Sticker sheet artists" ? 12 : isLongCopy ? 24 : 3}
            style={
              isLongCopy
                ? {
                    minHeight: "520px",
                    lineHeight: 1.6,
                    resize: "vertical",
                  }
                : undefined
            }
          />
        )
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

function CoverFocalPicker({
  src,
  value,
  onChange,
  defaultPosition = "50% 50%",
}: {
  src: string;
  value: string;
  onChange: (pos: string) => void;
  defaultPosition?: string;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const activePos = value.trim() || defaultPosition;
  const parts = activePos.split(/\s+/);
  const xPct = parts[0] || "50%";
  const yPct = parts[1] || "50%";

  function setFromPointer(clientX: number, clientY: number) {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, Math.round(((clientX - rect.left) / rect.width) * 100)));
    const y = Math.max(0, Math.min(100, Math.round(((clientY - rect.top) / rect.height) * 100)));
    onChange(`${x}% ${y}%`);
  }

  return (
    <div className="studio-field" style={{ marginTop: "0.5rem" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem", marginBottom: "0.35rem" }}>
        <span className="hint" style={{ margin: 0 }}>
          <strong>Homepage 4:3 crop</strong>: click or drag the focal point ({activePos})
        </span>
        {value.trim() ? (
          <button type="button" className="inline-button" onClick={() => onChange("")}>
            Reset
          </button>
        ) : null}
      </div>
      <div
        ref={frameRef}
        role="application"
        aria-label="Set cover image focal point"
        onPointerDown={(e) => {
          draggingRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          setFromPointer(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          setFromPointer(e.clientX, e.clientY);
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "360px",
          aspectRatio: "4 / 3",
          overflow: "hidden",
          border: "2px solid #061a12",
          cursor: "crosshair",
          userSelect: "none",
          touchAction: "none",
          background: "#061a12",
        }}
      >
        <img
          src={src}
          alt=""
          draggable={false}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: activePos,
            display: "block",
            pointerEvents: "none",
          }}
        />
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            left: xPct,
            top: yPct,
            width: "18px",
            height: "18px",
            transform: "translate(-50%, -50%)",
            borderRadius: "999px",
            border: "2px solid #ffffff",
            background: "rgba(0, 153, 99, 0.75)",
            boxShadow: "0 0 0 1px rgba(6, 26, 18, 0.9)",
            pointerEvents: "none",
          }}
        />
      </div>
    </div>
  );
}
