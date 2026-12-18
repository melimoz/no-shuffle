import type { Verdict } from "./verdicts";

export type ReaderComment = {
  id: string;
  target: string;
  name: string;
  body: string;
  verdict: Verdict | null;
  label: string;
  createdAt: string;
};

const SONG_SCALE = ["ON REPEAT", "PLAYLISTED", "WORTH A SPIN", "BACKGROUND", "SKIP IT"] as const;
const ALBUM_SCALE = ["NO SKIPS", "PLAYLISTED", "WORTH A SPIN", "BACKGROUND", "SKIP IT"] as const;

export function readerScale(album: boolean): Verdict[] {
  return [...(album ? ALBUM_SCALE : SONG_SCALE)];
}

export function commentHref(target: string) {
  const [kind, slug] = target.split(":");
  if (kind === "post" && slug) return `/reviews/${slug}`;
  if (kind === "listicle" && slug) return `/listicles/${slug}`;
  if (kind === "playlist" && slug) return `/playlists/${slug}`;
  if (kind === "archive" && slug) return `/archive/${slug}`;
  if (kind === "sotd") return "/song-of-the-day";
  return "/";
}

export function formatCommentWhen(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function cleanName(value: unknown) {
  if (typeof value !== "string") return "";
  const name = value.replace(/[\u0000-\u001F]/g, "").replace(/\s+/g, " ").trim();
  if (!name || name.length > 60) return "";
  return name;
}

export function cleanComment(value: unknown) {
  if (typeof value !== "string") return "";
  const body = value.replace(/\u0000/g, "").replace(/\r\n/g, "\n").trim();
  if (!body || body.length > 1500) return "";
  return body;
}
