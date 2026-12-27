import type { Metadata } from "next";
import Link from "next/link";
import { LyricMatchGame, type LyricDecoy } from "@/components/LyricMatchGame";
import { SongFeature } from "@/components/SongFeature";
import { coverFromUri } from "@/lib/artwork";
import { pacificDayNumber } from "@/lib/format";
import { listLyrics } from "@/lib/lyrics";
import { publishedPlaylists, publishedRecentSongs, publishedSiteSettings } from "@/lib/published";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Lyric Match · Free Lyric Guessing Game",
  description: "Match the lyric line to the right track and artist.",
  alternates: { canonical: "/lyric-match" },
  openGraph: {
    title: "Lyric Match · No Shuffle Arcade",
    description: "Match the lyric line to the right track and artist.",
    url: "/lyric-match",
  },
};

const MINI_GRID_PATTERN = [true, false, true, true, true, false, true, true, false];

export default async function LyricMatchPage() {
  const day = pacificDayNumber();
  const [lyrics, playlists, recentList, settings] = await Promise.all([
    listLyrics(),
    publishedPlaylists(),
    publishedRecentSongs(7, day),
    publishedSiteSettings(),
  ]);
  const [song, ...recentSongs] = recentList;

  const decoys: LyricDecoy[] = playlists.flatMap((playlist) =>
    playlist.tracks.map((t) => ({
      artist: t.artist,
      song: t.title,
      cover: coverFromUri(t.uri),
    })),
  );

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
              Games · Lyric Bank
            </Link>
            <span style={{ opacity: 0.78 }}>By Melissa Shain</span>
            <span style={{ opacity: 0.45 }}>·</span>
            <span style={{ color: "#009963", fontWeight: 700 }}>
              Guess the Track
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
            <span>LYRIC </span>
            <span style={{ color: "#009963" }}>MATCH</span>
          </h1>
        </div>

        {/* Crisp mini quote-card mark */}
        <div
          aria-hidden="true"
          style={{
            flexShrink: 0,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: "5px",
            width: "58px",
            height: "58px",
            padding: "8px",
            background: "#f6f4ef",
            border: "2px solid #009963",
          }}
        >
          <span style={{ display: "block", height: "6px", width: "100%", background: "#061a12" }} />
          <span style={{ display: "block", height: "6px", width: "78%", background: "#009963" }} />
          <span style={{ display: "block", height: "6px", width: "90%", background: "#061a12" }} />
          <span style={{ display: "block", height: "6px", width: "55%", background: "#061a12" }} />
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
          A favorite line from the No Shuffle Lyric Bank and four tracks. Pick the one it belongs to.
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

      <LyricMatchGame lyrics={lyrics} decoys={decoys} />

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
              recent={recentSongs}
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
