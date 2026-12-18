import Link from "next/link";
import { cookies } from "next/headers";
import { PollBoard } from "@/components/PollBoard";
import { Rating } from "@/components/Rating";
import { PinnedPhoto } from "@/components/PinnedPhoto";
import { Sleeve } from "@/components/Sleeve";
import { HomepageLead } from "@/components/HomepageLead";
import { SongFeature } from "@/components/SongFeature";
import { coverFor, coverFromUri } from "@/lib/artwork";
import { PLAYLIST_PIECES, type CatalogPiece } from "@/lib/catalog";
import { VIDEOS, videoThumb } from "@/lib/videos";
import { CATEGORY_LABEL, YEAR_SO_FAR, type Post, type Rating as RatingValue } from "@/lib/content";
import { LyricStrip } from "@/components/LyricStrip";
import { albumSkips, formatStamp, pacificDayNumber } from "@/lib/format";
import { lyricForDay } from "@/lib/lyric-types";
import { listLyrics } from "@/lib/lyrics";
import { byNewest } from "@/lib/order";
import { publishedLead, publishedListicles, publishedPinned, publishedPosts, publishedRecentSongs, publishedSongOnDay } from "@/lib/published";
import { pollViews } from "@/lib/polls";
import { isVoterId, VOTER_COOKIE } from "@/lib/voter";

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
  kicker: string;
  title: string;
  byline: string;
  dek: string;
  feature: string;
  cover: string | null;
  alt: string;
  rating: RatingValue | null;
};

function latelyCards(posts: Post[], listicles: CatalogPiece[], skip: string) {
  const cards = [
    ...posts.map((post) => ({
      date: post.date,
      category: post.category,
      card: {
        key: `post:${post.slug}`,
        href: `/reviews/${post.slug}`,
        kicker: `${CATEGORY_LABEL[post.category]} · ${formatStamp(post.date)}`,
        title: post.title,
        byline: `${post.artist} - ${post.work}`,
        dek: post.dek,
        feature: leadExcerpt(post),
        cover: coverFor(post.media?.spotifyId),
        alt: `${post.artist} - ${post.work}`,
        rating:
          post.category === "review"
            ? { ...post.rating, skips: albumSkips(post.media?.kind, post.rating.skips) }
            : null,
      } satisfies HomeCard,
    })),
    ...listicles.map((piece) => ({
      date: piece.date,
      category: "listicles" as const,
      card: {
        key: `listicle:${piece.slug}`,
        href: piece.path,
        kicker: `Best Of · ${formatStamp(piece.date)}`,
        title: piece.title,
        byline: `${piece.tracks[0].artist} - ${piece.tracks[0].title}`,
        dek: piece.dek,
        feature: piece.dek,
        cover: coverFromUri(piece.tracks[0].uri),
        alt: `${piece.tracks[0].artist} - ${piece.tracks[0].title}`,
        rating: null,
      } satisfies HomeCard,
    })),
  ];
  return byNewest(cards)
    .map((item) => item.card)
    .filter((card) => card.key !== skip)
    .slice(0, 3);
}

export default async function HomePage() {
  const jar = await cookies();
  const voter = jar.get(VOTER_COOKIE)?.value ?? null;
  const polls = await pollViews(isVoterId(voter) ? voter : null);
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
          <article className="card lately-feature">
            {lead.cover ? <Sleeve src={lead.cover} alt={lead.alt} /> : null}
            <div className="lately-copy">
              <p className="kicker">{lead.kicker}</p>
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
            <article key={item.key} className="card">
              {item.cover ? <Sleeve src={item.cover} alt={item.alt} /> : null}
              <p className="kicker">{item.kicker}</p>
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
      <div className="section-head">
        <h2>Take the poll, ok?</h2>
        <Link href="/polls">All three polls</Link>
      </div>
      <div className="split">
        <PollBoard polls={polls} featured="top-five-2026" />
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
        </aside>
      </div>
    </div>
  );
}
