import type { Metadata } from "next";
import Link from "next/link";
import { TimelineGame, type TimelineTrack } from "@/components/TimelineGame";
import { SongFeature } from "@/components/SongFeature";
import { coverFromUri } from "@/lib/artwork";
import { pacificDayNumber } from "@/lib/format";
import {
  publishedListicles,
  publishedPlaylists,
  publishedPostPlaylists,
  publishedRecentSongs,
  publishedSiteSettings,
} from "@/lib/published";

export const metadata: Metadata = {
  title: "Timeline · Free Music Release Date Game",
  description:
    "A free music timeline game. Place No Shuffle picks in chronological " +
    "order by release year. One wrong drop ends your run.",
  alternates: { canonical: "/timeline" },
  openGraph: {
    title: "Timeline · No Shuffle Arcade",
    description:
      "Place No Shuffle picks in chronological order by release year. One wrong drop ends your run.",
    url: "/timeline",
  },
};

export const revalidate = 3600;

const MINI_GRID_PATTERN = [true, false, true, true, true, false, true, true, false];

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
  const [listicles, playlists, postPlaylists, recentSongs, settings] = await Promise.all([
    publishedListicles(),
    publishedPlaylists(),
    publishedPostPlaylists(),
    publishedRecentSongs(200, day),
    publishedSiteSettings(),
  ]);
  const [song, ...otherSongs] = recentSongs;
  const latestSeven = otherSongs.slice(0, 6);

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
  for (const entry of recentSongs) {
    const raw = entry as typeof entry & {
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

  // 3. Playlists & post-embedded playlists (includes any track that has a real release year synced)
  const allPlaylists = [...playlists, ...postPlaylists];
  for (const playlist of allPlaylists) {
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
      <header
        style={{
          margin: "0 0 0.75rem",
          padding: "0.85rem 1.15rem",
          background: "#061a12",
          color: "#f6f4ef",
          border: "2px solid #009963",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "1rem",
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "0.5rem",
              marginBottom: "0.3rem",
              fontFamily: "var(--font-mono)",
              fontSize: "0.66rem",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            <Link
              href="/games"
              style={{
                background: "#009963",
                color: "#061a12",
                fontWeight: 800,
                padding: "0.12rem 0.45rem",
                textDecoration: "none",
              }}
            >
              Games · Archive
            </Link>
            <span style={{ opacity: 0.78 }}>By Melissa Shain</span>
            <span style={{ opacity: 0.45 }}>·</span>
            <span style={{ color: "#009963", fontWeight: 700 }}>
              Order the Years
            </span>
          </div>

          <h1
            style={{
              margin: 0,
              fontSize: "clamp(1.7rem, 4.5vw, 2.35rem)",
              fontWeight: 900,
              lineHeight: 0.95,
              letterSpacing: "-0.03em",
              textTransform: "uppercase",
            }}
          >
            <span>TIME</span>
            <span style={{ color: "#009963" }}>LINE</span>
          </h1>
        </div>

        {/* Crisp mini timeline-axis mark */}
        <div
          aria-hidden="true"
          style={{
            flexShrink: 0,
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "58px",
            height: "58px",
            padding: "8px 7px",
            background: "#f6f4ef",
            border: "2px solid #009963",
          }}
        >
          <span
            style={{
              position: "absolute",
              left: "12px",
              top: "11px",
              bottom: "11px",
              width: "2px",
              background: "#061a12",
            }}
          />
          {[
            { dot: "#061a12", width: "24px", bar: "#061a12" },
            { dot: "#009963", width: "28px", bar: "#009963" },
            { dot: "#061a12", width: "18px", bar: "#061a12" },
          ].map((row, idx) => (
            <div
              key={idx}
              style={{
                position: "relative",
                display: "flex",
                alignItems: "center",
                gap: "5px",
              }}
            >
              <span
                style={{
                  display: "block",
                  width: "11px",
                  height: "11px",
                  borderRadius: "999px",
                  background: row.dot,
                  border: "2px solid #f6f4ef",
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  display: "block",
                  height: "6px",
                  width: row.width,
                  background: row.bar,
                }}
              />
            </div>
          ))}
        </div>
      </header>

      <div
        style={{
          margin: "0 0 1.25rem",
          padding: "0.45rem 0 0.45rem 0.85rem",
          borderLeft: "3px solid #009963",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.5rem 1rem",
        }}
      >
        <p
          style={{
            margin: 0,
            fontSize: "0.98rem",
            lineHeight: 1.4,
            color: "var(--ink)",
          }}
        >
          <strong
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "0.7rem",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "#009963",
              marginRight: "0.55rem",
            }}
          >
            How to play
          </strong>
          Place each track before, between, or after the songs on the board. Same-year ties count as right, and one wrong placement ends your run.
        </p>

        <Link
          href="/games"
          style={{
            flexShrink: 0,
            fontFamily: "var(--font-mono)",
            fontSize: "0.7rem",
            fontWeight: 700,
            letterSpacing: "0.07em",
            textTransform: "uppercase",
            textDecoration: "none",
            color: "var(--muted)",
          }}
        >
          ← All Games
        </Link>
      </div>

      <TimelineGame tracks={tracks} />

      <div
        style={{
          marginTop: "2.75rem",
          paddingTop: "1.5rem",
          borderTop: "2px dashed var(--line)",
        }}
      >
        <p
          className="kicker"
          style={{ margin: "0 0 0.75rem", opacity: 0.7 }}
        >
          After the game · Around No Shuffle
        </p>

        <section className="home-sotd-box" aria-labelledby="home-sotd-heading">
          <div className="home-sotd-head">
            <h2 id="home-sotd-heading">{settings.homeSotdHeading}</h2>
            <Link href="/song-of-the-day">{settings.homeSotdLink}</Link>
          </div>
          <div className="home-sotd-body">
            <SongFeature
              song={song}
              recent={latestSeven}
              level="h3"
              recentHeading={settings.homeRecentHeading}
              recentLink={settings.homeRecentLink}
              compact
            />
          </div>
          <Link
            href="/shuffle-grid"
            aria-label="Play Shuffle Grid"
            className="home-sotd-spinning"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.75rem",
              textDecoration: "none",
              background: "#061a12",
              color: "#f6f4ef",
              border: "2px solid #009963",
              padding: "0.55rem 0.75rem",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", minWidth: 0 }}>
              <div
                aria-hidden="true"
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: "2px",
                  width: "42px",
                  height: "42px",
                  padding: "3px",
                  background: "#061a12",
                  border: "1px solid #009963",
                  flexShrink: 0,
                }}
              >
                {MINI_GRID_PATTERN.map((filled, idx) => (
                  <span
                    key={idx}
                    style={{
                      display: "block",
                      borderRadius: "1px",
                      background: filled ? "#009963" : "rgba(246, 244, 239, 0.22)",
                    }}
                  />
                ))}
              </div>
              <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "0.35rem 0.65rem", minWidth: 0 }}>
                <span
                  className="sticker"
                  style={{
                    margin: 0,
                    background: "#009963",
                    color: "#061a12",
                    border: "none",
                    fontSize: "0.66rem",
                    fontWeight: 800,
                    letterSpacing: "0.07em",
                    padding: "0.14rem 0.42rem",
                  }}
                >
                  Shuffle Grid · Weekly
                </span>
                <span style={{ fontSize: "0.86rem", fontWeight: 700, color: "#f6f4ef" }}>
                  A 3x3 music trivia grid. Can you go 9 for 9?
                </span>
              </div>
            </div>
            <span
              style={{
                flexShrink: 0,
                background: "#009963",
                color: "#061a12",
                fontFamily: "var(--font-mono)",
                fontSize: "0.68rem",
                fontWeight: 800,
                letterSpacing: "0.07em",
                textTransform: "uppercase",
                padding: "0.28rem 0.6rem",
                whiteSpace: "nowrap",
              }}
            >
              Play →
            </span>
          </Link>
        </section>
      </div>
    </div>
  );
}
