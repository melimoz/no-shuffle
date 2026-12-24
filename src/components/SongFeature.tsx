import Link from "next/link";
import { Player } from "./Player";
import { RichText } from "./RichText";
import { Sleeve } from "./Sleeve";
import { TagList } from "./TagList";
import { AUTHOR } from "@/lib/author";
import { formatStamp } from "@/lib/format";
import type { PresentedSong } from "@/lib/content";

function dayLabel(iso: string) {
  return formatStamp(iso).replace(/, \d{4}$/, "");
}

function listenLinks(song: PresentedSong) {
  const links: { label: string; href: string }[] = [];
  if (song.spotify?.open) links.push({ label: "Listen on Spotify", href: song.spotify.open });
  if (song.apple?.open) links.push({ label: "Apple Music", href: song.apple.open });
  if (song.bandcamp) links.push({ label: "Bandcamp", href: song.bandcamp });
  return links;
}

export function SongFeature({
  song,
  recent = [],
  level = "h2",
  recentHeading = "Recent songs of the day",
  recentLink = "Full rotation \u2192",
  compact = false,
}: {
  song: PresentedSong;
  recent?: PresentedSong[];
  level?: "h1" | "h2" | "h3";
  recentHeading?: string;
  recentLink?: string;
  compact?: boolean;
}) {
  const Title = level;
  const songHref = `/song-of-the-day#${song.iso}`;

  if (compact) {
    const [first] = song.commentary;
    const links = listenLinks(song);
    const hasPlayer = Boolean(song.spotify || song.apple || song.bandcamp);

    return (
      <article className="hero hero-compact" style={{ gridTemplateColumns: "1fr" }}>
        <div
          className="hero-copy scrap sotd-copy"
          style={{
            display: "grid",
            gridTemplateColumns: recent.length > 0 ? "minmax(0, 1.55fr) minmax(240px, 1fr)" : "1fr",
            gap: "1.25rem 2rem",
            alignItems: "start",
          }}
        >
          <div className="tape" aria-hidden="true" />

          {/* Left column: SOTD details + compact player */}
          <div style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: "0.85rem" }}>
            <div>
              <div className="sotd-cover">
                <Link href={songHref} aria-label={`Open ${song.title} by ${song.artist}`} style={{ display: "block" }}>
                  <Sleeve src={song.cover} alt={`${song.artist} - ${song.title}`} />
                </Link>
              </div>
              <p className="sticker">Song of the day · {formatStamp(song.iso)}</p>
              <p className="kicker">
                {song.year} · {song.list}
              </p>
              <Title>
                <Link href={songHref} style={{ color: "inherit", textDecoration: "none" }}>
                  “{song.title}”{" "}
                  <span className="sotd-artist" style={{ fontWeight: 400, opacity: 0.78 }}>
                    {song.artist}
                  </span>
                </Link>
              </Title>
              {first ? (
                <p className="sotd-blurb" style={{ maxWidth: "56ch", marginBottom: 0 }}>
                  <RichText text={first} />
                </p>
              ) : null}
            </div>

            {song.commentary.length > 1 || (!hasPlayer && links.length > 0) ? (
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.75rem" }}>
                {song.commentary.length > 1 ? (
                  <Link
                    href={songHref}
                    style={{
                      fontFamily: "var(--mono)",
                      fontSize: "0.72rem",
                      fontWeight: 600,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      color: "var(--moss-deep)",
                      textDecoration: "underline",
                      textUnderlineOffset: "0.2em",
                    }}
                  >
                    Read the rest {"\u2192"}
                  </Link>
                ) : null}
                {!hasPlayer
                  ? links.map((item) => (
                      <a
                        key={item.label}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          fontFamily: "var(--mono)",
                          fontSize: "0.72rem",
                          letterSpacing: "0.08em",
                          textTransform: "uppercase",
                          color: "var(--moss-deep)",
                          textDecoration: "underline",
                          textUnderlineOffset: "0.2em",
                        }}
                      >
                        {item.label} {"\u2197\uFE0E"}
                      </a>
                    ))
                  : null}
              </div>
            ) : null}

            {hasPlayer ? (
              <div style={{ marginTop: "0.15rem" }}>
                <Player
                  title={song.title}
                  kind={song.kind ?? "track"}
                  spotify={song.spotify}
                  apple={song.apple}
                  bandcamp={song.bandcamp}
                  eager
                />
              </div>
            ) : null}
          </div>

          {/* Right column: compact vertical Recent Spins list */}
          {recent.length > 0 ? (
            <aside
              aria-label={recentHeading}
              style={{
                borderLeft: "1px solid rgba(15, 91, 63, 0.18)",
                paddingLeft: "1.5rem",
                display: "flex",
                flexDirection: "column",
                gap: "0.65rem",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  justifyContent: "space-between",
                  gap: "0.5rem",
                  borderBottom: "1px solid rgba(15, 91, 63, 0.14)",
                  paddingBottom: "0.4rem",
                }}
              >
                <span
                  style={{
                    fontFamily: "var(--mono)",
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: "var(--moss-deep)",
                  }}
                >
                  Recent spins
                </span>
                <Link
                  href="/song-of-the-day"
                  style={{
                    fontFamily: "var(--mono)",
                    fontSize: "0.68rem",
                    fontWeight: 600,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    color: "var(--moss-deep)",
                    textDecoration: "underline",
                    textUnderlineOffset: "0.2em",
                    whiteSpace: "nowrap",
                  }}
                >
                  {recentLink}
                </Link>
              </div>

              <ol
                style={{
                  listStyle: "none",
                  margin: 0,
                  padding: 0,
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.55rem",
                }}
              >
                {recent.slice(0, 4).map((item) => (
                  <li key={item.iso}>
                    <Link
                      href={`/song-of-the-day#${item.iso}`}
                      style={{
                        display: "flex",
                        alignItems: "baseline",
                        justifyContent: "space-between",
                        gap: "0.75rem",
                        textDecoration: "none",
                        color: "inherit",
                        fontSize: "0.9rem",
                        lineHeight: 1.35,
                      }}
                    >
                      <span style={{ minWidth: 0 }}>
                        <strong style={{ fontWeight: 700 }}>{item.title}</strong>{" "}
                        <em style={{ opacity: 0.72 }}>{item.artist}</em>
                      </span>
                      <time
                        dateTime={item.iso}
                        style={{
                          fontFamily: "var(--mono)",
                          fontSize: "0.68rem",
                          opacity: 0.65,
                          whiteSpace: "nowrap",
                          flexShrink: 0,
                        }}
                      >
                        {dayLabel(item.iso)}
                      </time>
                    </Link>
                  </li>
                ))}
              </ol>
            </aside>
          ) : null}
        </div>
      </article>
    );
  }

  return (
    <article className="hero">
      <div className="hero-copy scrap sotd-copy">
        <div className="tape" aria-hidden="true" />
        <div className="sotd-cover">
          <Link href={songHref} aria-label={`Open ${song.title} by ${song.artist}`} style={{ display: "block" }}>
            <Sleeve src={song.cover} alt={`${song.artist} - ${song.title}`} />
          </Link>
        </div>
        <p className="sticker">Song of the day · {formatStamp(song.iso)}</p>
        <p className="byline">{AUTHOR}</p>
        <p className="kicker">
          {song.artist} · {song.year} · {song.list}
        </p>
        <Title>{song.title}</Title>
        {song.commentary.map((paragraph, index) => (
          <p key={`${index}-${paragraph.slice(0, 24)}`}>
            <RichText text={paragraph} />
          </p>
        ))}
        {song.youtubeId ? (
          <p>
            <a href={`https://www.youtube.com/watch?v=${song.youtubeId}`} target="_blank" rel="noopener noreferrer">
              Watch the video
            </a>
          </p>
        ) : null}
        <TagList tags={song.tags} />
      </div>
      <div className="sotd-side">
        <Player title={song.title} kind={song.kind ?? "track"} spotify={song.spotify} apple={song.apple} bandcamp={song.bandcamp} eager />
        <aside className="sotd-recent" aria-labelledby="recent-songs-heading">
          <header>
            <p id="recent-songs-heading">{recentHeading}</p>
            <Link href="/song-of-the-day">{recentLink}</Link>
          </header>
          <ol>
            {recent.map((item) => (
              <li key={item.iso}>
                <Link href={`/song-of-the-day#${item.iso}`}>
                  <span>
                    <strong>{item.title}</strong> <em>by {item.artist}</em>
                  </span>
                  <time dateTime={item.iso}>{dayLabel(item.iso)}</time>
                </Link>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </article>
  );
}
