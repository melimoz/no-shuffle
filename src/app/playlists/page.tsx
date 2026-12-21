import type { Metadata } from "next";
import Link from "next/link";
import { GuestMixes } from "@/components/GuestMixes";
import { PageIntro } from "@/components/PageIntro";
import { Player } from "@/components/Player";
import { RankedTracks } from "@/components/RankedTracks";
import { SpotifyEmbed } from "@/components/SpotifyEmbed";
import { publishedPlaylists, publishedSiteSettings } from "@/lib/published";
import { listMixes } from "@/lib/submissions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Playlists",
  description: "Playlists by Melissa Shain on Spotify and Apple Music, plus guest mixes from readers.",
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
      <PageIntro kicker={settings.playlistsKicker} title={settings.playlistsTitle} lede={settings.playlistsIntro} />
      <div className="jump-row">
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
                  Melissa Shain’s playlist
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
