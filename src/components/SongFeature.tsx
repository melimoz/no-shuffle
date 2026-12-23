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
    return (
      <>
        <article className="hero hero-compact" style={{ gridTemplateColumns: "1fr" }}>
          <div
            className="hero-copy scrap sotd-copy"
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "1rem 2rem",
            }}
          >
            <div className="tape" aria-hidden="true" />
            <div style={{ flex: "1 1 360px", minWidth: 0 }}>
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
                <p className="sotd-blurb" style={{ maxWidth: "56ch" }}>
                  <RichText text={first} />
                </p>
              ) : null}
            </div>
            {links.length > 0 || song.commentary.length > 1 ? (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "stretch",
                  gap: "0.5rem",
                  flex: "0 0 200px",
                  minWidth: "180px",
                }}
              >
                {links.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      minHeight: "40px",
                      padding: "0.42rem 0.85rem",
                      border: "1px solid var(--moss-deep)",
                      background: "var(--paper-2)",
                      color: "var(--moss-deep)",
                      fontFamily: "var(--mono)",
                      fontSize: "0.72rem",
                      fontWeight: 600,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      textDecoration: "none",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {item.label} {"\u2197\uFE0E"}
                  </a>
                ))}
                {song.commentary.length > 1 ? (
                  <Link
                    href={songHref}
                    style={{
                      textAlign: "center",
                      marginTop: "0.1rem",
                      fontFamily: "var(--mono)",
                      fontSize: "0.72rem",
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      color: "var(--moss-deep)",
                      textDecoration: "underline",
                      textUnderlineOffset: "0.2em",
                    }}
                  >
                    Read the rest {"\u2197\uFE0E"}
                  </Link>
                ) : null}
              </div>
            ) : null}
          </div>
        </article>
        {recent.length > 0 ? (
          <nav className="sotd-strip" aria-label={recentHeading}>
            <span className="sotd-strip-label">Earlier</span>
            <ul
              style={{
                display: "flex",
                flexWrap: "nowrap",
                gap: "0.35rem 1.25rem",
                flex: 1,
                minWidth: 0,
                overflowX: "auto",
                scrollbarWidth: "none",
              }}
            >
              {recent.slice(0, 5).map((item) => (
                <li key={item.iso} style={{ whiteSpace: "nowrap", flexShrink: 0 }}>
                  <Link href={`/song-of-the-day#${item.iso}`}>
                    <strong>{item.title}</strong> <em>{item.artist}</em>
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              className="sotd-strip-all"
              href="/song-of-the-day"
              style={{
                flexShrink: 0,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "0.38rem 0.8rem",
                background: "var(--moss-deep, #0f5b3f)",
                color: "#f7f4ee",
                fontFamily: "var(--mono)",
                fontSize: "0.7rem",
                fontWeight: 600,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                textDecoration: "none",
                whiteSpace: "nowrap",
              }}
            >
              Full rotation →
            </Link>
          </nav>
        ) : null}
      </>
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
