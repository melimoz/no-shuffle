import Link from "next/link";
import { Rating } from "@/components/Rating";
import { PinnedPhoto } from "@/components/PinnedPhoto";
import { Sleeve } from "@/components/Sleeve";
import { ScrollRail } from "@/components/ScrollRail";
import { HomepageLead } from "@/components/HomepageLead";
import { SongFeature } from "@/components/SongFeature";
import { coverFromUri } from "@/lib/artwork";
import type { CatalogPiece } from "@/lib/catalog";
import { videoThumb } from "@/lib/videos";
import { pieceMark, postCover, visibleRating, type LiveShow, type PieceMark, type Post, type Rating as RatingValue } from "@/lib/content";
import { PieceBadge } from "@/components/PieceBadge";
import { LyricStrip } from "@/components/LyricStrip";
import { formatStamp, pacificDayNumber } from "@/lib/format";
import { lyricForDay } from "@/lib/lyric-types";
import { listLyrics } from "@/lib/lyrics";
import { byNewest } from "@/lib/order";
import { publishedLead, publishedListicles, publishedPinned, publishedPlaylists, publishedPosts, publishedRecentSongs, publishedSiteSettings, publishedVideos } from "@/lib/published";
import type { Metadata } from "next";
import { RichText } from "@/components/RichText";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

type HomeCard = {
  key: string;
  href: string;
  title: string;
  byline: string;
  dek: string;
  cover: string | null;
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
      return {
        date: post.date,
        category: post.category,
        card: {
          key: `post:${post.slug}`,
          href: `/reviews/${post.slug}`,
          title: post.title,
          byline,
          dek: post.dek,
          cover: postCover(post),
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
          title: piece.title,
          byline,
          dek: piece.dek,
          cover: piece.cover ?? coverFromUri(first?.uri),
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
    .slice(0, 3);
}

export default async function HomePage() {
  const day = pacificDayNumber();
  const [recentList, posts, pinned, lyrics, listicles, homepageLead, settings, shelf, playlists] = await Promise.all([
    publishedRecentSongs(5, day),
    publishedPosts(),
    publishedPinned(),
    listLyrics(),
    publishedListicles(),
    publishedLead(),
    publishedSiteSettings(),
    publishedVideos(),
    publishedPlaylists(),
  ]);
  const [song, ...recentSongs] = recentList;
  const lyric = lyricForDay(lyrics, day);
  const skip = homepageLead.kind === "post" ? `post:${homepageLead.post.slug}` : `listicle:${homepageLead.piece.slug}`;
  const lately = latelyCards(posts, listicles, skip);
  const watching = shelf.find((video) => video.shelf !== "favorites") ?? shelf[0];
  const latestPlaylists = playlists.slice(0, 9);

  return (
    <div className="page">
      <HomepageLead lead={homepageLead} heading={settings.leadSubhead} />
      <div className="section-head">
        <h2>{settings.latelyHeading}</h2>
        <Link href="/reviews">{settings.latelyLink}</Link>
      </div>
      <div className="lately-compact">
        {lately.map((item) => (
          <article key={item.key} className={item.mark.record ? "card lately-mini is-record" : "card lately-mini"}>
            {item.cover ? <Sleeve src={item.cover} alt={item.alt} /> : null}
            <div className="lately-mini-body" style={{ display: "flex", flexDirection: "column", flex: 1 }}>
              <p className="piece-row">
                <PieceBadge mark={item.mark} />
                <span className="piece-when">{item.when}</span>
              </p>
              <h3>
                <Link href={item.href}>{item.title}</Link>
              </h3>
              {item.byline ? <p className="byline">{item.byline}</p> : null}
              <p className="lately-mini-dek">{item.dek}</p>
              <div
                className="card-foot"
                style={{
                  marginTop: "auto",
                  paddingTop: "0.75rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "0.75rem",
                }}
              >
                {item.rating ? <Rating rating={item.rating} compact /> : <span />}
                <Link
                  href={item.href}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.35rem",
                    padding: "0.45rem 0.85rem",
                    background: "var(--moss-deep)",
                    color: "#fff",
                    fontSize: "0.72rem",
                    fontWeight: 700,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    textDecoration: "none",
                    whiteSpace: "nowrap",
                  }}
                >
                  Read it →
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
      <div className="section-head">
        <h2>{settings.homeSotdHeading}</h2>
        <Link href="/song-of-the-day">{settings.homeSotdLink}</Link>
      </div>
      <SongFeature
        song={song}
        recent={recentSongs}
        level="h3"
        recentHeading={settings.homeRecentHeading}
        recentLink={settings.homeRecentLink}
        compact
      />
      <aside
        aria-label="Currently spinning"
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "0.5rem 0.85rem",
          marginTop: "0.75rem",
          padding: "0.65rem 0.9rem",
          background: "rgba(0, 0, 0, 0.03)",
          border: "1px solid rgba(0, 0, 0, 0.08)",
          borderRadius: "4px",
          fontSize: "0.9rem",
        }}
      >
        <span
          className="sticker"
          style={{ margin: 0, fontSize: "0.72rem", letterSpacing: "0.06em" }}
        >
          Spinning · {settings.spinningFormat}
        </span>
        <span>
          <strong>{settings.spinningArtist}</strong> - <em>{settings.spinningAlbum}</em>
        </span>
        <span style={{ opacity: 0.72 }}>{settings.spinningNote}</span>
      </aside>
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
        <PinnedPhoto photo={pinned} />
        <LyricStrip entry={lyric} />
      </div>
      {watching ? (
        <Link className="now-watching home-now-watching" href="/videos">
          {videoThumb(watching) ? <img src={videoThumb(watching)} alt="" /> : <div className="video-fallback">Video</div>}
          <div>
            <p className="kicker">{settings.nowWatchingKicker}</p>
            <h2>
              {watching.artist} - {watching.title}
            </h2>
            <p>
              <RichText text={settings.nowWatchingBlurb} />
            </p>
            <span>{settings.nowWatchingCta}</span>
          </div>
        </Link>
      ) : null}
    </div>
  );
}
