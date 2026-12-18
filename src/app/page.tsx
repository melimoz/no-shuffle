import Link from "next/link";
import { Rating } from "@/components/Rating";
import { PinnedPhoto } from "@/components/PinnedPhoto";
import { Sleeve } from "@/components/Sleeve";
import { HomepageLead } from "@/components/HomepageLead";
import { SongFeature } from "@/components/SongFeature";
import { coverFor, coverFromUri } from "@/lib/artwork";
import { PLAYLIST_PIECES, type CatalogPiece } from "@/lib/catalog";
import { VIDEOS, videoThumb } from "@/lib/videos";
import { pieceMark, postCover, visibleRating, YEAR_SO_FAR, type LiveShow, type PieceMark, type Post, type Rating as RatingValue } from "@/lib/content";
import { PieceBadge } from "@/components/PieceBadge";
import { LyricStrip } from "@/components/LyricStrip";
import { formatLiveLine, formatStamp, pacificDayNumber } from "@/lib/format";
import { lyricForDay } from "@/lib/lyric-types";
import { listLyrics } from "@/lib/lyrics";
import { byNewest } from "@/lib/order";
import { publishedLead, publishedListicles, publishedPinned, publishedPosts, publishedRecentSongs, publishedSongOnDay } from "@/lib/published";
export const dynamic = "force-dynamic";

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
  when: string;
  mark: PieceMark;
};

function latelyCards(posts: Post[], listicles: CatalogPiece[], skip: string) {
  const cards = [
    ...posts.map((post) => ({
      date: post.date,
      category: post.category,
      card: {
        key: `post:${post.slug}`,
        href: `/reviews/${post.slug}`,
        title: post.title,
        byline: `${post.artist} - ${post.work}`,
        dek: post.dek,
        feature: leadExcerpt(post),
        cover: postCover(post),
        alt: `${post.artist} - ${post.work}`,
        rating: visibleRating(post),
        live: post.category === "live" ? post.live ?? null : null,
        when: formatStamp(post.date),
        mark: pieceMark(post),
      } satisfies HomeCard,
    })),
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
  const song = await publishedSongOnDay(day);
  const recentSongs = (await publishedRecentSongs(5, day)).slice(1);
  const posts = await publishedPosts();
  const pinned = await publishedPinned();
  const lyric = lyricForDay(await listLyrics(), pacificDayNumber());
  const listicles = await publishedListicles();
  const homepageLead = await publishedLead();
  const skip = homepageLead.kind === "post" ? `post:${homepageLead.post.slug}` : `listicle:${homepageLead.piece.slug}`;
  const [lead, ...rest] = latelyCards(posts, listicles, skip);
  const watching = VIDEOS[0];
  const [indie, turn] = PLAYLIST_PIECES;

  return (
    <div className="page">
      <HomepageLead lead={homepageLead} />
      <SongFeature song={song} recent={recentSongs} />
      <div className="desk-pair">
        <PinnedPhoto photo={pinned} />
        <LyricStrip entry={lyric} />
      </div>
      <Link className="now-watching" href="/videos">
        <img src={videoThumb(watching.id)} alt="" />
        <div>
          <p className="kicker">Now watching</p>
          <h2>
            {watching.artist} - {watching.title}
          </h2>
          <p>
            Fifteen videos from the 2026 Best New Music playlist. I start with this one. The rest are one click away,
            and I probably missed yours. Sorry!
          </p>
          <span>Watch the pile</span>
        </div>
      </Link>
      <div className="section-head">
        <h2>Lately</h2>
        <Link href="/reviews">All the writing</Link>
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
              <h3>
                <Link href={lead.href}>{lead.title}</Link>
              </h3>
              <p className="byline">{lead.byline}</p>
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
              <h3>
                <Link href={item.href}>{item.title}</Link>
              </h3>
              <p className="byline">{item.byline}</p>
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
        <h2>House favorites</h2>
        <Link href="/song-of-the-day">Daily archive</Link>
      </div>
      <ol className="tally">
        {YEAR_SO_FAR.map((item, index) => (
          <li key={item.title}>
            <Link href={item.href}>
              <Sleeve kind="row" src={coverFor(posts.find((post) => post.slug === item.href.split("/").pop())?.media?.spotifyId)} alt="" />
              <em>0{index + 1}</em>
              <strong>{item.title}</strong>
              <span>{item.artist}</span>
              <span>{item.note}</span>
            </Link>
          </li>
        ))}
      </ol>
      <aside className="playlist-tease">
        <p className="sticker">Playlists</p>
        <h2>
          {indie.title}. {turn.title}.
        </h2>
        <p>
          {indie.trackCount} tracks in {indie.title}, {turn.trackCount} in {turn.title}. My order, Spotify players,
          the whole list. There’s still a box for your own link.
        </p>
        <p>
          <Link href="/playlists">Open the drawer</Link>
        </p>
        <p>
          <Link href="/submit">Nominate a song</Link> if I missed one.
        </p>
      </aside>
    </div>
  );
}
