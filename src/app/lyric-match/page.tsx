import type { Metadata } from "next";
import Link from "next/link";
import { LyricMatchGame, type LyricDecoy } from "@/components/LyricMatchGame";
import { PageIntro } from "@/components/PageIntro";
import { SongFeature } from "@/components/SongFeature";
import { pacificDayNumber } from "@/lib/format";
import { listLyrics } from "@/lib/lyrics";
import { publishedPlaylists, publishedRecentSongs, publishedSiteSettings } from "@/lib/published";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Lyric Match · Games",
  description: "Guess which song each line from the No Shuffle Lyric Bank belongs to.",
  alternates: { canonical: "/lyric-match" },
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
    playlist.tracks.map((t) => ({ artist: t.artist, song: t.title })),
  );

  return (
    <div className="page">
      <p className="kicker">
        <Link href="/games">Games</Link> · Lyric Bank
      </p>
      <PageIntro
        kicker="Guess the Track"
        title="Lyric Match"
        lede="A favorite line from the No Shuffle Lyric Bank and four tracks. Pick the one it belongs to."
      />
      <LyricMatchGame lyrics={lyrics} decoys={decoys} />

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
  );
}
