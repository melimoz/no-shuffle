import { PLAYLIST_PIECES } from "./catalog";

export type NominationTarget = { id: string; label: string };

export type Nomination = {
  id: string;
  playlist: string;
  playlistLabel: string;
  artist: string;
  title: string;
  spotifyUrl: string | null;
  name: string;
  note: string;
  added: boolean;
  cosigns: number;
  mine: boolean;
  createdAt: string;
};

export type GuestMix = {
  id: string;
  title: string;
  spotifyUrl: string;
  embedUrl: string;
  name: string;
  pitch: string;
  status: "pending" | "approved";
  createdAt: string;
};

export type ArtistSubmission = {
  id: string;
  artist: string;
  title: string;
  link: string;
  releaseDate: string;
  location: string;
  email: string;
  pitch: string;
  status: "pending" | "reviewed";
  createdAt: string;
};

export const GENERAL_TARGET: NominationTarget = { id: "general", label: "General / New Mix" };

const SPOTIFY_ID = "[A-Za-z0-9]{22}";
const TRACK_URL = new RegExp(`^https://open\\.spotify\\.com/(?:intl-[a-z]{2}/)?track/(${SPOTIFY_ID})(?:[/?#].*)?$`);
const PLAYLIST_URL = new RegExp(
  `^https://open\\.spotify\\.com/(?:intl-[a-z]{2}/)?playlist/(${SPOTIFY_ID})(?:[/?#].*)?$`,
);

export function nominationTargetsFor(
  playlists: { slug: string; title: string }[],
): NominationTarget[] {
  return [GENERAL_TARGET, ...playlists.map((piece) => ({ id: piece.slug, label: piece.title }))];
}

export function nominationTargets(): NominationTarget[] {
  return nominationTargetsFor(PLAYLIST_PIECES);
}

export function playlistLabel(id: string, targets?: NominationTarget[]) {
  const list = targets ?? nominationTargets();
  return (
    list.find((item) => item.id === id)?.label ??
    nominationTargets().find((item) => item.id === id)?.label ??
    GENERAL_TARGET.label
  );
}

export function isTargetId(value: string, targets?: NominationTarget[]) {
  const list = targets ?? nominationTargets();
  return list.some((item) => item.id === value);
}

export function cleanTrackUrl(value: unknown): { ok: true; url: string | null } | { ok: false } {
  if (typeof value !== "string" || !value.trim()) return { ok: true, url: null };
  const match = TRACK_URL.exec(value.trim());
  if (!match) return { ok: false };
  return { ok: true, url: `https://open.spotify.com/track/${match[1]}` };
}

export function cleanPlaylistUrl(value: unknown) {
  if (typeof value !== "string") return null;
  const match = PLAYLIST_URL.exec(value.trim());
  if (!match) return null;
  return { url: `https://open.spotify.com/playlist/${match[1]}`, id: match[1] };
}

export function playlistEmbed(id: string) {
  return /^[A-Za-z0-9]{22}$/.test(id) ? `https://open.spotify.com/embed/playlist/${id}` : null;
}

export function cleanArtistLink(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const raw = value.trim();
  if (!raw || raw.length > 300) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}
