import type { Metadata } from "next";
import Link from "next/link";
import { GuestMixes } from "@/components/GuestMixes";
import { Player } from "@/components/Player";
import { RankedTracks } from "@/components/RankedTracks";
import { SpotifyEmbed } from "@/components/SpotifyEmbed";
import { publishedPlaylists, publishedSiteSettings } from "@/lib/published";
import { listMixes } from "@/lib/submissions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Playlists · Curated Mixes from No Shuffle",
  description: "Browse curated indie rock and pop playlists from No Shuffle. Themed mixes, seasonal picks, and throwback sets with tracklists and listening links.",
  alternates: { canonical: "/playlists" },
};

function formatDurationMs(ms: number): string {
  const totalMinutes = Math.round(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

function getPlaylistRuntime(piece: Awaited<ReturnType<typeof publishedPlaylists>>[number]): string | null {
  const data = piece as Record<string, unknown>;

  if (typeof data.runtime === "string" && data.runtime.trim()) return data.runtime.trim();
  if (typeof data.duration === "string" && data.duration.trim()) return data.duration.trim();
  if (typeof data.durationMs === "number" && data.durationMs > 0) return formatDurationMs(data.durationMs);
  if (typeof data.totalDurationMs === "number" && data.totalDurationMs > 0) return formatDurationMs(data.totalDurationMs);

  const totalFromTracks = piece.tracks.reduce((sum, track) => {
    const t = track as Record<string, unknown>;
    if (typeof t.durationMs === "number") return sum + t.durationMs;
    if (typeof t.duration_ms === "number") return sum + t.duration_ms;
    return sum;
  }, 0);

  return totalFromTracks > 0 ? formatDurationMs(totalFromTracks) : null;
}

export default async function PlaylistsPage() {
  const [settings, playlists, guestMixes] = await Promise.all([
    publishedSiteSettings(),
    publishedPlaylists(),
    listMixes(false),
  ]);
  return (
    <div className="page">
      <header
        style={{
          margin: "0 0 1.25rem",
          padding: "0.9rem 1.15rem",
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
              marginBottom: "0.35rem",
              fontFamily: "var(--font-mono)",
              fontSize: "0.66rem",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            <span
              style={{
                background: "#009963",
                color: "#061a12",
                fontWeight: 800,
                padding: "0.12rem 0.45rem",
              }}
            >
              {settings.playlistsKicker || "My Mixes"}
            </span>
            <span style={{ opacity: 0.78 }}>By Melissa Shain</span>
            <span style={{ opacity: 0.45 }}>·</span>
            <span style={{ color: "#009963", fontWeight: 700 }}>
              {playlists.length} {playlists.length === 1 ? "Playlist" : "Playlists"}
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
            <span>NO SHUFFLE </span>
            <span style={{ color: "#009963" }}>PLAYLISTS</span>
          </h1>

          <p
            style={{
              margin: "0.35rem 0 0",
              fontFamily: "var(--font-mono)",
              fontSize: "0.72rem",
              lineHeight: 1.35,
              color: "rgba(246, 244, 239, 0.84)",
            }}
          >
            {settings.playlistsIntro}
          </p>
        </div>

        {/* Crisp mini tracklist mark */}
        <div
          aria-hidden="true"
          style={{
            flexShrink: 0,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            gap: "5px",
            width: "56px",
            height: "56px",
            padding: "8px",
            background: "#f6f4ef",
            border: "2px solid #009963",
          }}
        >
          <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <span style={{ width: "6px", height: "6px", background: "#009963", flexShrink: 0 }} />
            <span style={{ height: "5px", width: "100%", background: "#061a12" }} />
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <span style={{ width: "6px", height: "6px", background: "#061a12", flexShrink: 0 }} />
            <span style={{ height: "5px", width: "80%", background: "#009963" }} />
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <span style={{ width: "6px", height: "6px", background: "#009963", flexShrink: 0 }} />
            <span style={{ height: "5px", width: "92%", background: "#061a12" }} />
          </span>
        </div>
      </header>

      <div className="jump-row" style={{ marginTop: "0.25rem" }}>
        {playlists.map((piece) => (
          <a key={piece.slug} href={`#${piece.slug}`}>
            {piece.title}
          </a>
        ))}
      </div>
      {playlists.map((piece, index) => {
        const opener = piece.tracks[0];
        const closer = piece.tracks.length > 1 ? piece.tracks[piece.tracks.length - 1] : null;
        const runtime = getPlaylistRuntime(piece);
        return (
          <article
            key={piece.slug}
            id={piece.slug}
            className="feature-block"
            data-playlist-id={piece.id}
            style={{
              borderTop: "2px solid var(--moss-deep)",
              paddingTop: "2rem",
              marginTop: index === 0 ? "1.5rem" : "3rem",
              scrollMarginTop: "1.5rem",
            }}
          >
            <div className="playlist-card" style={{ alignItems: "center" }}>
              <div className="playlist-copy" style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                <p className="kicker" style={{ margin: 0 }}>
                  A No Shuffle playlist
                  {piece.trackCount > 0 ? ` · ${piece.trackCount} tracks` : ""}
                  {runtime ? ` · ${runtime}` : ""}
                </p>
                <h2 style={{ margin: 0 }}>
                  <Link href={piece.path} style={{ color: "var(--ink)", textDecoration: "none" }}>
                    {piece.title}
                  </Link>
                </h2>
                <p style={{ margin: 0 }}>{piece.dek}</p>
                {opener ? (
                  <dl
                    style={{
                      margin: "0.25rem 0 0",
                      padding: "0.75rem 0.9rem",
                      borderLeft: "2px solid var(--moss-deep)",
                      background: "rgba(0, 0, 0, 0.025)",
                      display: "grid",
                      gap: "0.35rem",
                      fontSize: "0.85rem",
                    }}
                  >
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <dt style={{ fontWeight: 700, textTransform: "uppercase", fontSize: "0.72rem", letterSpacing: "0.06em", opacity: 0.65, minWidth: "3.75rem" }}>
                        Opens
                      </dt>
                      <dd style={{ margin: 0 }}>
                        {opener.title} <span style={{ opacity: 0.72 }}>· {opener.artist}</span>
                      </dd>
                    </div>
                    {closer ? (
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <dt style={{ fontWeight: 700, textTransform: "uppercase", fontSize: "0.72rem", letterSpacing: "0.06em", opacity: 0.65, minWidth: "3.75rem" }}>
                          Closes
                        </dt>
                        <dd style={{ margin: 0 }}>
                          {closer.title} <span style={{ opacity: 0.72 }}>· {closer.artist}</span>
                        </dd>
                      </div>
                    ) : null}
                  </dl>
                ) : null}
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    gap: "0.85rem 1.15rem",
                    marginTop: "0.35rem",
                  }}
                >
                  <Link
                    href={piece.path}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.35rem",
                      padding: "0.55rem 1rem",
                      background: "var(--moss-deep)",
                      color: "#fff",
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                      textDecoration: "none",
                    }}
                  >
                    Read the piece →
                  </Link>
                  <span style={{ fontSize: "0.85rem" }}>
                    <a href={piece.url} target="_blank" rel="noopener noreferrer">
                      Open in Spotify
                    </a>
                    {piece.apple ? (
                      <>
                        {" · "}
                        <a href={piece.apple.open} target="_blank" rel="noopener noreferrer">
                          Apple Music
                        </a>
                      </>
                    ) : null}
                  </span>
                </div>
              </div>
              {piece.apple ? (
                <Player
                  title={piece.title}
                  kind="playlist"
                  spotify={{ embed: piece.embedUrl, open: piece.url, credit: "Spotify" }}
                  apple={piece.apple}
                  height={420}
                  eager={index === 0}
                />
              ) : (
                <SpotifyEmbed title={`${piece.title} on Spotify`} src={piece.embedUrl} eager={index === 0} height={420} />
              )}
            </div>
            {piece.tracks.length > 0 ? (
              <details style={{ marginTop: "1.25rem" }}>
                <summary
                  style={{
                    cursor: "pointer",
                    fontSize: "0.85rem",
                    fontWeight: 700,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    color: "var(--moss-deep)",
                    padding: "0.5rem 0",
                    userSelect: "none",
                  }}
                >
                  Show tracklist ({piece.tracks.length} tracks)
                </summary>
                <div style={{ marginTop: "0.75rem" }}>
                  <RankedTracks tracks={piece.tracks} name={piece.title} heading="The tracklist" level={3} mode="playlist" />
                </div>
              </details>
            ) : null}
          </article>
        );
      })}
      <GuestMixes mixes={guestMixes} heading={settings.guestMixesHeading} invite={settings.guestMixesInvite} />
    </div>
  );
}
