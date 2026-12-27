import Link from "next/link";
import { Rating } from "@/components/Rating";
import { GamesHubCard } from "@/components/GamesHubCard";
import { Sleeve } from "@/components/Sleeve";
import { ScrollRail } from "@/components/ScrollRail";
import { HomepageLead } from "@/components/HomepageLead";
import { SongFeature } from "@/components/SongFeature";
import { coverFromUri } from "@/lib/artwork";
import type { CatalogPiece } from "@/lib/catalog";
import { pieceMark, postCover, visibleRating, type LiveShow, type PieceMark, type Post, type Rating as RatingValue } from "@/lib/content";
import { PieceBadge } from "@/components/PieceBadge";
import { LyricStrip } from "@/components/LyricStrip";
import { formatStamp, pacificDayNumber } from "@/lib/format";
import { lyricForDay } from "@/lib/lyric-types";
import { listLyrics } from "@/lib/lyrics";
import { byNewest } from "@/lib/order";
import { publishedLead, publishedListicles, publishedPlaylists, publishedPosts, publishedRecentSongs, publishedSiteSettings } from "@/lib/published";
import type { Metadata } from "next";
import { RichText } from "@/components/RichText";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const MINI_GRID_PATTERN = [true, false, true, true, true, false, true, true, false];

// Switch between: "banner" | "bigger-left" | "editorial"
const LATELY_DESKTOP_VARIANT: "banner" | "bigger-left" | "editorial" = "editorial";

type HomeCard = {
  key: string;
  href: string;
  category: string;
  title: string;
  byline: string;
  dek: string;
  cover: string | null;
  coverPosition: string | null;
  alt: string;
  rating: RatingValue | null;
  live: LiveShow | null;
  newsLine: string;
  when: string;
  mark: PieceMark;
};

function latelyCards(posts: Post[], listicles: CatalogPiece[], skip: string) {
  const cards = [
    ...posts.map((post) => {
      const byline = [post.artist, post.work].filter(Boolean).join(" - ");
      const newsLine =
        post.category === "news" && post.news
          ? [post.news.keyDate, post.news.labelOrTour].filter(Boolean).join(" · ")
          : "";
      const rawPos = (post as Post & { coverPosition?: string }).coverPosition;
      const rawShortDek = (post as Post & { shortDek?: string }).shortDek;
      const cardDek =
        typeof rawShortDek === "string" && rawShortDek.trim() ? rawShortDek.trim() : post.dek;
      return {
        date: post.date,
        category: post.category,
        card: {
          key: `post:${post.slug}`,
          href: `/reviews/${post.slug}`,
          category: post.category,
          title: post.title,
          byline,
          dek: cardDek,
          cover: postCover(post),
          coverPosition: typeof rawPos === "string" && rawPos.trim() ? rawPos.trim() : null,
          alt: byline || post.title,
          rating: visibleRating(post),
          live: post.category === "live" ? post.live ?? null : null,
          newsLine,
          when: formatStamp(post.date),
          mark: pieceMark(post),
        } satisfies HomeCard,
      };
    }),
    ...listicles.map((piece) => {
      const first = piece.tracks[0];
      const byline = first ? `${first.artist} - ${first.title}` : piece.subtitle;
      return {
        date: piece.date,
        category: "listicles" as const,
        card: {
          key: `listicle:${piece.slug}`,
          href: piece.path,
          category: "listicles",
          title: piece.title,
          byline,
          dek: piece.dek,
          cover: piece.cover ?? coverFromUri(first?.uri),
          coverPosition: null,
          alt: first ? `${first.artist} - ${first.title}` : piece.title,
          rating: null,
          live: null,
          newsLine: "",
          when: formatStamp(piece.date),
          mark: pieceMark({ category: "listicles" }),
        } satisfies HomeCard,
      };
    }),
  ];
  return byNewest(cards)
    .map((item) => item.card)
    .filter((card) => card.key !== skip)
    .slice(0, 10);
}

export default async function HomePage() {
  const day = pacificDayNumber();
  const [recentList, posts, lyrics, listicles, homepageLead, settings, playlists] = await Promise.all([
    publishedRecentSongs(7, day),
    publishedPosts(),
    listLyrics(),
    publishedListicles(),
    publishedLead(),
    publishedSiteSettings(),
    publishedPlaylists(),
  ]);
  const [song, ...recentSongs] = recentList;
  const lyric = lyricForDay(lyrics, day);
  const skip =
    homepageLead.kind === "post"
      ? `post:${homepageLead.post.slug}`
      : `${homepageLead.kind}:${homepageLead.piece.slug}`;
  const allLately = latelyCards(posts, listicles, skip);
  const lately = allLately.slice(0, 3);
  const nextReads = allLately.slice(3, 5);
  const moreReads = allLately.slice(5, 10);
  const latestPlaylists = playlists.slice(0, 9);

  return (
    <div className="page">
      <style>{`
        .lately-mini-body {
          display: flex;
          flex-direction: column;
          flex: 1;
          min-width: 0;
        }
        .lately-mini-head {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
        }
        .lately-mini-thumb {
          display: block;
          flex: 0 0 72px;
          width: 72px;
        }
        .lately-mini-meta {
          min-width: 0;
          flex: 1;
        }
        .lately-mini-foot {
          margin-top: auto;
          padding-top: 0.75rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
        }
        .lately-banner-link {
          position: relative;
          display: block;
          width: 100%;
          aspect-ratio: 16 / 9;
          overflow: hidden;
          margin-bottom: 0.75rem;
          background: #061a12;
          border: 1px solid rgba(6, 26, 18, 0.14);
        }
        .lately-banner-bg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          transform: scale(1.14);
          filter: blur(18px) brightness(0.75);
          pointer-events: none;
        }
        .lately-banner-fg {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: contain;
          object-position: center;
          display: block;
        }
        .also-on-left-stack {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }
        .also-on-left-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          padding-bottom: 0.5rem;
          margin-bottom: 1rem;
          border-bottom: 1px solid rgba(6, 26, 18, 0.14);
        }
        .also-on-left-stack .home-now-watching + .home-now-watching {
          border-top: 1px solid rgba(6, 26, 18, 0.12) !important;
          padding-top: 1.15rem !important;
          margin-top: 1.15rem !important;
        }

        @media (min-width: 641px) {
          /* Variant 1: Full-width banner art inside boxed cards */
          .page .lately-compact.is-banner .card.lately-mini {
            display: flex;
            flex-direction: column;
            padding: 0.9rem;
          }
          .page .lately-compact.is-banner .lately-mini-head {
            display: block;
          }
          .page .lately-compact.is-banner .lately-mini-thumb {
            display: none;
          }
          .page .lately-compact.is-banner .lately-mini-meta h3 {
            font-size: 1.12rem;
            line-height: 1.22;
            margin: 0.2rem 0 0.25rem;
          }
          .page .lately-compact.is-banner .lately-mini-dek {
            margin: 0.35rem 0 0;
          }

          /* Variant 2: Bigger left-side square art, tighter copy, no Read it link */
          .page .lately-compact.is-bigger-left .card.lately-mini {
            padding: 1rem;
          }
          .page .lately-compact.is-bigger-left .lately-banner-link {
            display: none;
          }
          .page .lately-compact.is-bigger-left .lately-mini-thumb {
            flex: 0 0 108px;
            width: 108px;
          }
          .page .lately-compact.is-bigger-left .lately-mini-meta h3 {
            font-size: 1.08rem;
            line-height: 1.2;
            margin: 0.2rem 0 0;
          }
          .page .lately-compact.is-bigger-left .lately-mini-meta .byline {
            display: none;
          }
          .page .lately-compact.is-bigger-left .lately-mini-dek {
            margin: 0.65rem 0 0;
          }
          .page .lately-compact.is-bigger-left .lately-mini-foot {
            padding-top: 0.5rem;
          }
          .page .lately-compact.is-bigger-left .lately-mini-readmore {
            display: none;
          }

          /* Variant 3: Unboxed editorial ledger row with equal columns & 4/3 covers */
          .page .lately-compact.is-editorial {
            display: grid !important;
            grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
            gap: 0 !important;
            border-top: 2px solid #061a12 !important;
            border-bottom: 1px solid rgba(6, 26, 18, 0.16) !important;
            background: transparent !important;
          }
          .page .lately-compact.is-editorial .card.lately-mini {
            background: transparent !important;
            border: 0 !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            padding: 1rem 1rem 1.05rem !important;
            display: flex !important;
            flex-direction: column !important;
          }
          .page .lately-compact.is-editorial .card.lately-mini + .card.lately-mini {
            border-left: 1px solid rgba(6, 26, 18, 0.16) !important;
          }
          .page .lately-compact.is-editorial .lately-banner-link {
            aspect-ratio: 4 / 3;
            margin-bottom: 0.75rem;
            background: transparent;
            border: 1px solid rgba(6, 26, 18, 0.14);
          }
          .page .lately-compact.is-editorial .lately-banner-bg {
            display: none !important;
          }
          .page .lately-compact.is-editorial .lately-banner-fg {
            object-fit: cover !important;
            object-position: center;
          }
          .page .lately-compact.is-editorial .card.lately-mini.is-live .lately-banner-fg {
            object-position: center 15%;
          }
          /* Reviews category only: keep full square album art with blurred side fill */
          .page .lately-compact.is-editorial .card.lately-mini.is-review .lately-banner-link {
            background: #061a12 !important;
          }
          .page .lately-compact.is-editorial .card.lately-mini.is-review .lately-banner-bg {
            display: block !important;
          }
          .page .lately-compact.is-editorial .card.lately-mini.is-review .lately-banner-fg {
            object-fit: contain !important;
            object-position: center !important;
          }
          .page .lately-compact.is-editorial .lately-mini-head {
            display: block;
          }
          .page .lately-compact.is-editorial .lately-mini-thumb {
            display: none;
          }
          .page .lately-compact.is-editorial .lately-mini-meta h3 {
            font-size: 1.12rem;
            line-height: 1.2;
            margin: 0.25rem 0 0.2rem;
          }
          .page .lately-compact.is-editorial .lately-mini-dek {
            margin: 0.3rem 0 0;
          }
          .page .lately-compact.is-editorial .lately-mini-foot {
            padding-top: 0.4rem;
          }
          .page .lately-compact.is-editorial .lately-mini-readmore {
            display: none;
          }
        }

        /* Compact mobile layout stays consistent across all variants */
        @media (max-width: 640px) {
          .lately-banner-link {
            display: none !important;
          }
          .lately-compact {
            gap: 0.6rem !important;
          }
          .lately-mini {
            display: block !important;
            min-height: 0 !important;
            padding: 0.75rem !important;
          }
          .lately-mini-head {
            gap: 0.65rem;
          }
          .lately-mini-thumb {
            flex: 0 0 58px;
            width: 58px;
          }
          .lately-mini-meta .piece-row {
            margin: 0 0 0.2rem !important;
          }
          .lately-mini-meta h3 {
            font-size: 0.98rem !important;
            line-height: 1.18 !important;
            margin: 0 0 0.15rem !important;
          }
          .lately-mini-meta .byline {
            font-size: 0.66rem !important;
            margin: 0 !important;
          }
          .lately-mini-dek {
            font-size: 0.85rem !important;
            line-height: 1.35 !important;
            margin: 0.45rem 0 0 !important;
          }
          .lately-mini-foot {
            margin-top: 0.45rem !important;
            padding-top: 0.4rem !important;
            border-top: 1px solid rgba(6, 26, 18, 0.08);
          }
        }
      `}</style>
      <HomepageLead lead={homepageLead} heading={settings.leadSubhead} listicles={listicles} />
      <div className="section-head">
        <h2>{settings.latelyHeading}</h2>
        <Link href="/reviews">{settings.latelyLink}</Link>
      </div>
      <div className={`lately-compact is-${LATELY_DESKTOP_VARIANT}`}>
        {lately.map((item) => {
          const isReview =
            item.category?.toLowerCase() === "review" ||
            item.category?.toLowerCase() === "reviews";
          const cardClasses = [
            "card",
            "lately-mini",
            item.mark.record ? "is-record" : "",
            item.live ? "is-live" : "",
            isReview ? "is-review" : "",
          ]
            .filter(Boolean)
            .join(" ");

          return (
            <article key={item.key} className={cardClasses}>
              <div className="lately-mini-body">
                {item.cover && (LATELY_DESKTOP_VARIANT === "banner" || LATELY_DESKTOP_VARIANT === "editorial") ? (
                  <Link href={item.href} aria-label={`Read ${item.title}`} className="lately-banner-link">
                    <img src={item.cover} alt="" aria-hidden="true" className="lately-banner-bg" />
                    <img
                      src={item.cover}
                      alt={item.alt}
                      className="lately-banner-fg"
                      style={!isReview && item.coverPosition ? { objectPosition: item.coverPosition } : undefined}
                    />
                  </Link>
                ) : null}
                <div className="lately-mini-head">
                  {item.cover ? (
                    <Link href={item.href} aria-label={`Read ${item.title}`} className="lately-mini-thumb">
                      <Sleeve src={item.cover} alt={item.alt} />
                    </Link>
                  ) : null}
                  <div className="lately-mini-meta">
                    <p className="piece-row">
                      <PieceBadge mark={item.mark} />
                      <span className="piece-when">{item.when}</span>
                    </p>
                    <h3>
                      <Link href={item.href}>{item.title}</Link>
                    </h3>
                    {item.byline ? <p className="byline">{item.byline}</p> : null}
                  </div>
                </div>
                <p className="lately-mini-dek">{item.dek}</p>
                <div className="lately-mini-foot">
                  {item.rating ? <Rating rating={item.rating} compact /> : <span />}
                  <Link
                    className="text-link lately-mini-readmore"
                    href={item.href}
                    style={{ fontWeight: 700, whiteSpace: "nowrap" }}
                  >
                    Read it →
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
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
      {latestPlaylists.length > 0 ? (
        <section className="home-playlists" aria-labelledby="home-playlists-heading">
          <ScrollRail
            label="playlists"
            intro={
              <>
                <p className="sticker">{settings.playlistTeaseKicker}</p>
                <h2 id="home-playlists-heading">
                  {settings.playlistTeaseHeading === "Indie Remix. Turn Up. Vintage BIRP."
                    ? "Sequenced mixes"
                    : settings.playlistTeaseHeading}
                </h2>
                {settings.playlistTeaseCopy ? (
                  <p className="home-playlists-copy">
                    <RichText text={settings.playlistTeaseCopy} />
                  </p>
                ) : null}
              </>
            }
            actions={
              <Link className="tease-cta-primary" href="/playlists">
                {settings.playlistTeaseLink}
              </Link>
            }
          >
            {latestPlaylists.map((piece) => {
              const cover = piece.cover || (piece.tracks[0] ? coverFromUri(piece.tracks[0].uri) : null);
              return (
                <Link key={piece.slug} className="home-playlist-card" href={piece.path}>
                  <div className="home-playlist-art">
                    {cover ? (
                      <Sleeve src={cover} alt={piece.title} />
                    ) : (
                      <div className="home-playlist-fallback" aria-hidden="true">
                        <span>{piece.stamp}</span>
                      </div>
                    )}
                  </div>
                  <p className="home-playlist-meta">
                    <span className="home-playlist-stamp">{piece.stamp}</span>
                    {piece.trackCount > 0 ? (
                      <span className="home-playlist-count">{piece.trackCount} tracks</span>
                    ) : (
                      <span className="home-playlist-count">{formatStamp(piece.date)}</span>
                    )}
                  </p>
                  <h3>{piece.title}</h3>
                  <p className="home-playlist-dek">{piece.dek}</p>
                  <p className="home-playlist-cta">
                    {piece.tracks.length > 0 ? "Listen & search tracklist →" : "Open playlist →"}
                  </p>
                </Link>
              );
            })}
          </ScrollRail>
          <div className="home-playlists-foot">
            <p>Got a track or a full sequence I should hear?</p>
            <div className="playlist-tease-actions">
              <Link className="tease-cta-secondary" href="/submit">
                Nominate a song
              </Link>
              <Link className="tease-cta-secondary" href="/submit?tab=mix">
                Send a mix
              </Link>
            </div>
          </div>
        </section>
      ) : null}
      <div className="desk-pair is-compact">
        <GamesHubCard />
        <LyricStrip entry={lyric} />
      </div>
      {nextReads.length > 0 ? (
        <section className="also-on-split" aria-label="Also on No Shuffle">
          <div className="also-on-left-stack">
            <div className="also-on-left-head">
              <p className="kicker" style={{ margin: 0 }}>Also on No Shuffle</p>
            </div>
            {nextReads.map((item) => (
              <Link
                key={item.key}
                className="now-watching home-now-watching"
                href={item.href}
                style={{ margin: 0, borderTop: 0, borderBottom: 0 }}
              >
                {item.cover ? <img src={item.cover} alt={item.alt} /> : <div className="video-fallback">{item.mark.label}</div>}
                <div>
                  <p className="kicker">
                    {item.mark.label} · {item.when}
                  </p>
                  <h2>{item.title}</h2>
                  <p>{item.dek}</p>
                  <span>Read it →</span>
                </div>
              </Link>
            ))}
          </div>
          {moreReads.length > 0 ? (
            <div className="also-on-list">
              <div className="also-on-list-head">
                <p className="kicker" style={{ margin: 0 }}>Keep reading</p>
                <Link href="/reviews">All writing →</Link>
              </div>
              <ul>
                {moreReads.map((item) => (
                  <li key={item.key}>
                    <Link href={item.href}>
                      <span className="also-on-meta">
                        {item.mark.label} · {item.when}
                      </span>
                      <strong>{item.title}</strong>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
