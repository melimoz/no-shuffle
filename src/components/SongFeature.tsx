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
  const links: { label: string; key: "spotify" | "apple" | "bandcamp"; href: string }[] = [];
  if (song.spotify?.open) links.push({ label: "Spotify", key: "spotify", href: song.spotify.open });
  if (song.apple?.open) links.push({ label: "Apple Music", key: "apple", href: song.apple.open });
  if (song.bandcamp) links.push({ label: "Bandcamp", key: "bandcamp", href: song.bandcamp });
  return links;
}

function ServiceIcon({ kind }: { kind: "spotify" | "apple" | "bandcamp" }) {
  if (kind === "spotify") {
    return (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.58 14.44a.62.62 0 0 1-.86.2c-2.36-1.44-5.33-1.77-8.83-.97a.62.62 0 1 1-.28-1.22c3.83-.87 7.12-.5 9.77 1.12a.62.62 0 0 1 .2.87Zm1.22-2.72a.78.78 0 0 1-1.07.26c-2.7-1.66-6.82-2.14-10.01-1.17a.78.78 0 1 1-.45-1.5c3.65-1.1 8.19-.57 11.27 1.33.37.23.49.71.26 1.08Zm.11-2.83C14.68 8.97 9.35 8.8 6.26 9.73a.94.94 0 1 1-.54-1.8c3.55-1.08 9.45-.87 13.18 1.34a.94.94 0 0 1-.99 1.62Z" />
      </svg>
    );
  }
  if (kind === "apple") {
    return (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M19.5 3.25a.75.75 0 0 0-.9-.73l-9.5 1.9a.75.75 0 0 0-.6.73v10.22a3.25 3.25 0 1 0 1.5 2.74V10.1l8-1.6v5.87a3.25 3.25 0 1 0 1.5 2.74V3.25Z" />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M3 17.5 8.4 6.5H21l-5.4 11H3Z" />
    </svg>
  );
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
          .sotd-compact-feature {
            display: grid;
            grid-template-columns: 200px minmax(0, 1fr);
            gap: 1.5rem;
            align-items: center;
          }
          .sotd-compact-mobile-top {
            display: contents;
          }
          .sotd-compact-feature .sotd-cover {
            float: none !important;
            margin: 0 !important;
            width: 200px !important;
            max-width: 200px !important;
            position: relative !important;
            z-index: 1;
          }
          .sotd-compact-feature .sotd-cover > a,
          .sotd-compact-feature .sotd-cover .sleeve,
          .sotd-compact-feature .sotd-cover figure,
          .sotd-compact-feature .sotd-cover img {
            width: 100% !important;
            max-width: none !important;
            height: auto !important;
            display: block !important;
          }
          .sotd-compact-details {
            min-width: 0;
            display: flex;
            flex-direction: column;
            gap: 0.6rem;
          }
          .sotd-compact-details .sticker {
            margin: 0 0 0.25rem !important;
            align-self: flex-start;
          }
          .sotd-compact-details .kicker {
            margin: 0 !important;
          }
          .sotd-compact-details h1,
          .sotd-compact-details h2,
          .sotd-compact-details h3 {
            margin: 0 !important;
          }
          .sotd-compact-details .sotd-blurb {
            margin: 0 !important;
          }
          .sotd-compact-links {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            gap: 0.85rem;
            margin-top: 0.15rem;
          }
          .sotd-service-links {
            display: flex;
            align-items: center;
            gap: 0.85rem;
          }
          .sotd-service-icon {
            display: none;
          }
          .sotd-service-text {
            display: inline;
          }
          @media (max-width: 640px) {
            .sotd-compact-feature {
              display: flex;
              flex-direction: column;
              gap: 0.65rem;
              align-items: stretch;
            }
            .sotd-compact-mobile-top {
              display: grid;
              grid-template-columns: 84px minmax(0, 1fr);
              gap: 0.75rem;
              align-items: start;
              width: 100%;
            }
            .sotd-compact-feature .sotd-cover {
              width: 84px !important;
              max-width: 84px !important;
            }
            .sotd-compact-details {
              display: contents;
            }
            .sotd-compact-top {
              min-width: 0;
              overflow: hidden;
            }
            .sotd-compact-top .sticker {
              display: inline-block !important;
              max-width: 100% !important;
              white-space: normal !important;
              margin: 0 0 0.3rem !important;
              font-size: 0.58rem !important;
              line-height: 1.25 !important;
              letter-spacing: 0.04em !important;
              padding: 0.14rem 0.38rem !important;
            }
            .sotd-compact-top .kicker {
              margin: 0 0 0.2rem !important;
              font-size: 0.62rem !important;
              line-height: 1.25 !important;
            }
            .sotd-compact-top h1,
            .sotd-compact-top h2,
            .sotd-compact-top h3 {
              margin: 0 !important;
              font-size: 1.08rem !important;
              line-height: 1.18 !important;
            }
            .sotd-compact-feature .sotd-blurb {
              grid-column: 1 / -1 !important;
              margin: 0 !important;
              font-size: 0.88rem !important;
              line-height: 1.4 !important;
            }
            .sotd-compact-links {
              grid-column: 1 / -1 !important;
              flex-wrap: nowrap !important;
              justify-content: space-between !important;
              gap: 0.75rem !important;
              margin-top: 0 !important;
            }
            .sotd-service-links {
              gap: 0.45rem;
            }
            .sotd-service-text {
              display: none !important;
            }
            .sotd-service-icon {
              display: inline-flex !important;
              align-items: center;
              justify-content: center;
              width: 30px;
              height: 30px;
              border: 1px solid rgba(15, 91, 63, 0.25);
              background: rgba(15, 91, 63, 0.05);
              color: var(--moss-deep);
              text-decoration: none !important;
            }
            .sotd-read-rest {
              font-size: 0.68rem !important;
              white-space: nowrap !important;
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

          {/* Left column: larger cover + flush-aligned text and streaming links */}
          <div className="sotd-compact-feature">
            <div className="sotd-compact-mobile-top">
              <div className="sotd-cover">
                <Link href={songHref} aria-label={`Open ${song.title} by ${song.artist}`} style={{ display: "block" }}>
                  <Sleeve src={song.cover} alt={`${song.artist} - ${song.title}`} />
                </Link>
              </div>

              <div className="sotd-compact-details">
                <div className="sotd-compact-top">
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

                {first ? (
                  <p className="sotd-blurb" style={{ maxWidth: "56ch" }}>
                    <RichText text={first} />
                  </p>
                ) : null}

                {links.length > 0 || song.commentary.length > 1 ? (
                  <div className="sotd-compact-links">
                    {links.length > 0 ? (
                      <div className="sotd-service-links">
                        {links.map((item) => (
                          <a
                            key={item.label}
                            href={item.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Listen on ${item.label}`}
                            title={`Listen on ${item.label}`}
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
                            <span className="sotd-service-text">
                              {item.label} {"\u2197\uFE0E"}
                            </span>
                            <span className="sotd-service-icon">
                              <ServiceIcon kind={item.key} />
                            </span>
                          </a>
                        ))}
                      </div>
                    ) : null}
                    {song.commentary.length > 1 ? (
                      <Link
                        href={songHref}
                        className="sotd-read-rest"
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
            </div>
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
