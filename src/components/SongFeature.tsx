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

function splitListLabels(raw: string | undefined | null): string[] {
  if (!raw) return [];
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function listenLinks(song: PresentedSong) {
  const links: { label: string; href: string }[] = [];
  if (song.spotify?.open) links.push({ label: "Spotify", href: song.spotify.open });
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
  const postYear = Number(song.iso.slice(0, 4));
  const labels = splitListLabels(song.list);
  const isBackCatalog = labels.some((label) => label.toLowerCase().includes("back catalog"));
  const showYear = Boolean(song.year) && !(isBackCatalog && Number(song.year) === postYear);
  const listText = labels.join(" · ");

  if (compact) {
    const [first] = song.commentary;
    const links = listenLinks(song);

    return (
      <article className="hero hero-compact" style={{ gridTemplateColumns: "1fr" }}>
        <style>{`
          @media (max-width: 640px) {
            .sotd-compact-head {
              display: flex !important;
              align-items: flex-start !important;
              gap: 0.75rem !important;
            }
            .sotd-compact-head .sotd-cover {
              float: none !important;
              margin: 0 !important;
              width: 88px !important;
              flex: 0 0 88px !important;
            }
            .sotd-compact-meta {
              min-width: 0;
              flex: 1;
            }
            .sotd-compact-meta .sticker {
              margin: 0 0 0.35rem !important;
              font-size: 0.62rem !important;
              padding: 0.16rem 0.42rem !important;
            }
            .sotd-compact-meta .kicker {
              margin: 0 0 0.25rem !important;
              font-size: 0.64rem !important;
            }
            .sotd-compact-meta h1,
            .sotd-compact-meta h2,
            .sotd-compact-meta h3 {
              margin: 0 !important;
              font-size: 1.15rem !important;
              line-height: 1.18 !important;
            }
            .sotd-compact-grid .sotd-blurb {
              margin: 0.65rem 0 0 !important;
              font-size: 0.9rem !important;
              line-height: 1.4 !important;
            }
            .sotd-compact-links {
              gap: 0.55rem 0.85rem !important;
            }
            .sotd-compact-links a {
              font-size: 0.68rem !important;
            }
            .sotd-compact-recent {
              padding-top: 0.75rem !important;
              margin-top: 0.25rem !important;
            }
          }
        `}</style>
        <div
          className={`hero-copy scrap sotd-copy sotd-compact-grid${
            recent.length > 0 ? " has-recent" : ""
          }`}
        >
          <div className="tape" aria-hidden="true" />

          {/* Left column: SOTD details + compact inline links */}
          <div style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <div>
              <div className="sotd-compact-head">
                <div className="sotd-cover">
                  <Link href={songHref} aria-label={`Open ${song.title} by ${song.artist}`} style={{ display: "block" }}>
                    <Sleeve src={song.cover} alt={`${song.artist} - ${song.title}`} />
                  </Link>
                </div>
                <div className="sotd-compact-meta">
                  <p className="sticker">Song of the day · {formatStamp(song.iso)}</p>
                  <p className="kicker">
                    {showYear ? `${song.year}` : ""}
                    {showYear && listText ? " · " : ""}
                    {listText}
                  </p>
                  <Title>
                    <Link href={songHref} style={{ color: "inherit", textDecoration: "none" }}>
                      “{song.title}”{" "}
                      <span className="sotd-artist" style={{ fontWeight: 400, opacity: 0.78 }}>
                        {song.artist}
                      </span>
                    </Link>
                  </Title>
                </div>
              </div>
              {first ? (
                <p className="sotd-blurb" style={{ maxWidth: "56ch", marginBottom: 0 }}>
                  <RichText text={first} />
                </p>
              ) : null}
            </div>

            {links.length > 0 || song.commentary.length > 1 ? (
              <div
                className="sotd-compact-links"
                style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.85rem" }}
              >
                {links.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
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
                    {item.label} {"\u2197\uFE0E"}
                  </a>
                ))}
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
              </div>
            ) : null}
          </div>

          {/* Right column: compact vertical Recent Spins list */}
          {recent.length > 0 ? (
            <aside className="sotd-compact-recent" aria-label={recentHeading}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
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
          {song.artist}
          {showYear ? ` · ${song.year}` : ""}
          {listText ? ` · ${listText}` : ""}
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
