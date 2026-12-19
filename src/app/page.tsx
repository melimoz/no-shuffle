import Link from "next/link";
import { Rating } from "@/components/Rating";
import { PinnedPhoto } from "@/components/PinnedPhoto";
import { Sleeve } from "@/components/Sleeve";
import { HomepageLead } from "@/components/HomepageLead";
import { SongFeature } from "@/components/SongFeature";
import { coverFromUri } from "@/lib/artwork";
import type { CatalogPiece } from "@/lib/catalog";
import { videoThumb } from "@/lib/videos";
import { pieceMark, postCover, visibleRating, type LiveShow, type PieceMark, type Post, type Rating as RatingValue } from "@/lib/content";
import { PieceBadge } from "@/components/PieceBadge";
import { LyricStrip } from "@/components/LyricStrip";
import { formatLiveLine, formatStamp, pacificDayNumber } from "@/lib/format";
import { lyricForDay } from "@/lib/lyric-types";
import { listLyrics } from "@/lib/lyrics";
import { byNewest } from "@/lib/order";
import { publishedFavorites, publishedLead, publishedListicles, publishedPinned, publishedPosts, publishedRecentSongs, publishedSiteSettings, publishedVideos } from "@/lib/published";
import type { Metadata } from "next";
import { RichText } from "@/components/RichText";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

function leadExcerpt(post: Post) {
  const paragraph = post.blocks.find((block) => block.type === "p")?.text ?? post.dek;
  const sentences = paragraph.match(/[^.!?]+[.!?]+/g);
  if (!sentences || sentences.length < 2) return post.dek;
  return sentences.slice(0, 3).join(" ").trim();
}

type HomeCard = {
  key: string;
  href: string;
  title: string;
  byline: string;
  dek: string;
  feature: string;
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
          feature: leadExcerpt(post),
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
    ...listicles.map((piece) => ({
      date: piece.date,
      category: "listicles" as const,
      card: {
        key: `listicle:${piece.slug}`,
        href: piece.path,
        title: piece.title,
        byline: `${piece.tracks[0].artist} - ${piece.tracks[0].title}`,
        dek: piece.dek,
        feature: piece.dek,
        cover: coverFromUri(piece.tracks[0].uri),
        alt: `${piece.tracks[0].artist} - ${piece.tracks[0].title}`,
        rating: null,
        live: null,
        newsLine: "",
        when: formatStamp(piece.date),
        mark: pieceMark({ category: "listicles" }),
      } satisfies HomeCard,
    })),
  ];
  return byNewest(cards)
    .map((item) => item.card)
    .filter((card) => card.key !== skip)
    .slice(0, 3);
}

export default async function HomePage() {
  const day = pacificDayNumber();
  const [recentList, posts, pinned, lyrics, listicles, homepageLead, settings, shelf, favorites] = await Promise.all([
    publishedRecentSongs(5, day),
    publishedPosts(),
    publishedPinned(),
    listLyrics(),
    publishedListicles(),
    publishedLead(),
    publishedSiteSettings(),
    publishedVideos(),
    publishedFavorites(),
  ]);
  const [song, ...recentSongs] = recentList;
  const lyric = lyricForDay(lyrics, day);
  const skip = homepageLead.kind === "post" ? `post:${homepageLead.post.slug}` : `listicle:${homepageLead.piece.slug}`;
  const [lead, ...rest] = latelyCards(posts, listicles, skip);
  const watching = shelf.find((video) => video.shelf !== "favorites") ?? shelf[0];

  return (
    <div className="page">
      <HomepageLead lead={homepageLead} heading={settings.leadSubhead} />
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
      />
      <div className="desk-pair">
        <PinnedPhoto photo={pinned} />
        <LyricStrip entry={lyric} />
      </div>
      {watching ? (
        <Link className="now-watching" href="/videos">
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
      <div className="section-head">
        <h2>{settings.latelyHeading}</h2>
        <Link href="/reviews">{settings.latelyLink}</Link>
      </div>
      <div className="lately">
        {lead ? (
          <article className={lead.mark.record ? "card lately-feature is-record" : "card lately-feature"}>
            {lead.cover ? <Sleeve src={lead.cover} alt={lead.alt} /> : null}
            <div className="lately-copy">
              <p className="piece-row">
                <PieceBadge mark={lead.mark} />
                <span className="piece-when">{lead.when}</span>
              </p>
              {lead.live ? <p className="live-meta">{formatLiveLine(lead.live)}</p> : null}
              {lead.newsLine ? <p className="live-meta">{lead.newsLine}</p> : null}
              <h3>
                <Link href={lead.href}>{lead.title}</Link>
              </h3>
              {lead.byline ? <p className="byline">{lead.byline}</p> : null}
              <p>{lead.feature}</p>
              <div className="card-foot">
                {lead.rating ? <Rating rating={lead.rating} compact /> : null}
                <Link className="text-link" href={lead.href}>
                  Read it
                </Link>
              </div>
            </div>
          </article>
        ) : null}
        <div className="lately-row">
          {rest.map((item) => (
            <article key={item.key} className={item.mark.record ? "card is-record" : "card"}>
              {item.cover ? <Sleeve src={item.cover} alt={item.alt} /> : null}
              <p className="piece-row">
                <PieceBadge mark={item.mark} />
                <span className="piece-when">{item.when}</span>
              </p>
              {item.live ? <p className="live-meta">{formatLiveLine(item.live)}</p> : null}
              {item.newsLine ? <p className="live-meta">{item.newsLine}</p> : null}
              <h3>
                <Link href={item.href}>{item.title}</Link>
              </h3>
              {item.byline ? <p className="byline">{item.byline}</p> : null}
              <p>{item.dek}</p>
              <div className="card-foot">
                {item.rating ? <Rating rating={item.rating} compact /> : null}
                <Link className="text-link" href={item.href}>
                  Read it
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
      <div className="section-head">
        <h2>{settings.houseFavorites}</h2>
        <Link href="/song-of-the-day">{settings.houseLink}</Link>
      </div>
      {settings.houseFavoritesCopy ? (
        <p className="lede">
          <RichText text={settings.houseFavoritesCopy} />
        </p>
      ) : null}
      <ol className="tally">
        {favorites.map((item, index) => {
          const slug = item.href.startsWith("/reviews/") ? item.href.slice("/reviews/".length).split(/[?#]/)[0] : "";
          const matched = slug ? posts.find((post) => post.slug === slug) : undefined;
          const cover = item.cover || (matched ? postCover(matched) : null);
          const external = item.href.startsWith("https://");
          const content = (
            <>
              <Sleeve kind="row" src={cover} alt="" />
              <em>{String(index + 1).padStart(2, "0")}</em>
              <strong>{item.title}</strong>
              <span>{item.artist}</span>
              <span>{item.note}</span>
            </>
          );
          return (
            <li key={`${item.title}-${index}`}>
              {external ? (
                <a href={item.href} target="_blank" rel="noopener noreferrer">
                  {content}
                </a>
              ) : (
                <Link href={item.href}>{content}</Link>
              )}
            </li>
          );
        })}
      </ol>
      <aside className="playlist-tease">
        <p className="sticker">{settings.playlistTeaseKicker}</p>
        <h2>{settings.playlistTeaseHeading}</h2>
        <p>
          <RichText text={settings.playlistTeaseCopy} />
        </p>
        <div className="playlist-tease-actions">
          <Link className="tease-cta-primary" href="/playlists">
            {settings.playlistTeaseLink}
          </Link>
          <Link className="tease-cta-secondary" href="/submit">
            Nominate a song
          </Link>
          <Link className="tease-cta-secondary" href="/submit?tab=mix">
            Send a mix
          </Link>
        </div>
      </aside>
    </div>
  );
}
