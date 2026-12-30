import type { Metadata } from "next";
import Link from "next/link";
import { CoverArtGame, type CoverArtTrack } from "@/components/CoverArtGame";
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

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Cover Art · Free Album Cover Game",
  description:
    "A free cover art trivia game. Guess the song and artist from a zoomed-in " +
    "crop of its sleeve. Zoom out if you need a clue.",
  alternates: { canonical: "/cover-art" },
  openGraph: {
    title: "Cover Art · No Shuffle Arcade",
    description:
      "Guess the song and artist from a zoomed-in crop of its sleeve. Zoom out if you need a clue.",
    url: "/cover-art",
  },
};

const MINI_GRID_PATTERN = [true, false, true, true, true, false, true, true, false];

function itemKey(artist: string, label: string) {
  return `${artist.trim().toLowerCase()}::${label.trim().toLowerCase()}`;
}

export default async function CoverArtPage() {
  const day = pacificDayNumber();
  const [listicles, playlists, postPlaylists, allSongs, settings] = await Promise.all([
    publishedListicles(),
    publishedPlaylists(),
    publishedPostPlaylists(),
    publishedRecentSongs(500, day),
    publishedSiteSettings(),
  ]);
  const [song, ...otherSongs] = allSongs.slice(0, 7);

  const byKey = new Map<string, CoverArtTrack>();

  for (const list of listicles) {
    for (const track of list.tracks) {
      const raw = track as typeof track & { cover?: string | null; album?: string | null };
      const cover = raw.cover ?? coverFromUri(track.uri);
      const albumName = typeof raw.album === "string" ? raw.album.trim() : "";
      const label = albumName || track.title;
      if (!cover || !track.artist || !label) continue;
      const key = itemKey(track.artist, label);
      if (byKey.has(key)) continue;
      byKey.set(key, {
        id: `list-${list.slug}-${key}`,
        label,
        isAlbum: Boolean(albumName),
        artist: track.artist,
        cover,
        sourceLabel: list.title,
        sourcePath: list.path,
      });
    }
  }

  const allPlaylists = [...playlists, ...postPlaylists];
  for (const playlist of allPlaylists) {
    for (const track of playlist.tracks) {
      const raw = track as typeof track & { cover?: string | null; album?: string | null };
      const cover = raw.cover ?? coverFromUri(track.uri);
      const albumName = typeof raw.album === "string" ? raw.album.trim() : "";
      const label = albumName || track.title;
      if (!cover || !track.artist || !label) continue;
      const key = itemKey(track.artist, label);
      if (byKey.has(key)) continue;
      byKey.set(key, {
        id: `pl-${playlist.slug}-${key}`,
        label,
        isAlbum: Boolean(albumName),
        artist: track.artist,
        cover,
        sourceLabel: playlist.title,
        sourcePath: playlist.path,
      });
    }
  }

  for (const sotd of allSongs) {
    const raw = sotd as typeof sotd & { album?: string | null; uri?: string };
    const cover = sotd.cover ?? coverFromUri(raw.uri);
    const albumName = typeof raw.album === "string" ? raw.album.trim() : "";
    const label = albumName || sotd.title;
    if (!cover || !sotd.artist || !label) continue;
    const key = itemKey(sotd.artist, label);
    if (byKey.has(key)) continue;
    byKey.set(key, {
      id: `sotd-${sotd.iso}-${key}`,
      label,
      isAlbum: Boolean(albumName),
      artist: sotd.artist,
      cover,
      sourceLabel: "Song of the Day",
      sourcePath: `/song-of-the-day#${sotd.iso}`,
    });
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
              Games · Sleeves
            </Link>
            <span style={{ opacity: 0.78 }}>By Melissa Shain</span>
            <span style={{ opacity: 0.45 }}>·</span>
            <span style={{ color: "#009963", fontWeight: 700 }}>
              Zoom &amp; Guess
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
            <span>COVER </span>
            <span style={{ color: "#009963" }}>ART</span>
          </h1>
        </div>

        {/* Crisp mini crop-viewfinder icon */}
        <div
          aria-hidden="true"
          style={{
            flexShrink: 0,
            position: "relative",
            width: "58px",
            height: "58px",
            padding: "8px",
            background: "#f6f4ef",
            border: "2px solid #009963",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              background: "#061a12",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <span
              style={{
                position: "absolute",
                width: "24px",
                height: "24px",
                borderRadius: "999px",
                background: "#009963",
                bottom: "-6px",
                right: "-6px",
              }}
            />
            <span
              style={{
                position: "absolute",
                inset: "5px",
                border: "2px dashed #f6f4ef",
              }}
            />
          </div>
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
          Guess the song/artist from a zoomed-in crop of its cover art. Tap Zoom out if you need a clue.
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

      <CoverArtGame tracks={tracks} />

      <div
        style={{
          marginTop: "2.75rem",
          paddingTop: "1.5rem",
          borderTop: "2px dashed var(--line)",
        }}
      >
        <p className="kicker" style={{ margin: "0 0 0.75rem", opacity: 0.7 }}>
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
              recent={otherSongs}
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
