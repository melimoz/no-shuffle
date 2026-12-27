import type { Metadata } from "next";
import { TimelineGame, type TimelineTrack } from "@/components/TimelineGame";
import { coverFromUri } from "@/lib/artwork";
import { pacificDayNumber } from "@/lib/format";
import { publishedListicles, publishedPlaylists, publishedRecentSongs } from "@/lib/published";

export const metadata: Metadata = {
  title: "Timeline",
  description: "Put songs from the No Shuffle archive in chronological order.",
  alternates: { canonical: "/timeline" },
};

export const dynamic = "force-dynamic";

function parseYear(value: unknown): number | null {
  if (typeof value === "number" && value >= 1950 && value <= 2030) {
    return value;
  }
  if (typeof value === "string") {
    const match = value.match(/\b(19[5-9]\d|20[0-2]\d)\b/);
    if (match) return Number(match[0]);
  }
  return null;
}

function trackKey(artist: string, title: string) {
  return `${artist.trim().toLowerCase()}::${title.trim().toLowerCase()}`;
}

export default async function TimelinePage() {
  const day = pacificDayNumber();
  const [listicles, playlists, recentSongs] = await Promise.all([
    publishedListicles(),
    publishedPlaylists(),
    publishedRecentSongs(200, day),
  ]);

  const byKey = new Map<string, TimelineTrack>();

  // 1. Best Of lists (list year is a reliable fallback for release year)
  for (const list of listicles) {
    const fallbackYear = parseYear(list.stamp) ?? parseYear(list.title);
    for (const track of list.tracks) {
      const raw = track as typeof track & {
        year?: string | number;
        releaseYear?: string | number;
        cover?: string | null;
      };
      const year = parseYear(raw.releaseYear) ?? parseYear(raw.year) ?? fallbackYear;
      if (!year || !track.artist || !track.title) continue;
      const key = trackKey(track.artist, track.title);
      if (byKey.has(key)) continue;
      byKey.set(key, {
        id: `list-${list.slug}-${key}`,
        title: track.title,
        artist: track.artist,
        year,
        cover: raw.cover ?? coverFromUri(track.uri),
        sourceLabel: list.title,
        sourcePath: list.path,
      });
    }
  }

  // 2. Song of the Day / On Rotation tracks (uses actual release year if present)
  for (const song of recentSongs) {
    const raw = song as typeof song & {
      title?: string;
      song?: string;
      artist?: string;
      year?: string | number;
      releaseYear?: string | number;
      cover?: string | null;
      uri?: string;
    };
    const title = raw.title ?? raw.song;
    const artist = raw.artist;
    const year = parseYear(raw.releaseYear) ?? parseYear(raw.year);
    if (!year || !artist || !title) continue;
    const key = trackKey(artist, title);
    if (byKey.has(key)) continue;
    byKey.set(key, {
      id: `sotd-${key}`,
      title,
      artist,
      year,
      cover: raw.cover ?? coverFromUri(raw.uri),
      sourceLabel: "On Rotation",
      sourcePath: "/song-of-the-day",
    });
  }

  // 3. Playlists (includes any track that has a real release year synced)
  for (const playlist of playlists) {
    for (const track of playlist.tracks) {
      const raw = track as typeof track & {
        year?: string | number;
        releaseYear?: string | number;
        cover?: string | null;
      };
      const year = parseYear(raw.releaseYear) ?? parseYear(raw.year);
      if (!year || !track.artist || !track.title) continue;
      const key = trackKey(track.artist, track.title);
      if (byKey.has(key)) continue;
      byKey.set(key, {
        id: `pl-${playlist.slug}-${key}`,
        title: track.title,
        artist: track.artist,
        year,
        cover: raw.cover ?? coverFromUri(track.uri),
        sourceLabel: playlist.title,
        sourcePath: playlist.path,
      });
    }
  }

  const tracks = Array.from(byKey.values());

  return (
    <div className="page">
      <header style={{ marginBottom: "1.25rem" }}>
        <p className="kicker">No Shuffle Games</p>
        <h1 style={{ margin: "0.2rem 0 0.4rem" }}>Timeline</h1>
        <p className="lede" style={{ margin: 0 }}>
          Place each track before, between, or after the songs already on the board. Built from Best Of lists, playlists, and On Rotation.
        </p>
      </header>
      <TimelineGame tracks={tracks} />
    </div>
  );
}
