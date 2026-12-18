import Link from "next/link";
import { cookies } from "next/headers";
import { PollBoard } from "@/components/PollBoard";
import { Rating } from "@/components/Rating";
import { PinnedPhoto } from "@/components/PinnedPhoto";
import { Sleeve } from "@/components/Sleeve";
import { SongFeature } from "@/components/SongFeature";
import { YearCenterpiece } from "@/components/YearCenterpiece";
import { coverFor } from "@/lib/artwork";
import { BEST_OF_2026, PLAYLIST_PIECES } from "@/lib/catalog";
import { VIDEOS, videoThumb } from "@/lib/videos";
import { CATEGORY_LABEL, YEAR_SO_FAR, type Post } from "@/lib/content";
import { LyricStrip } from "@/components/LyricStrip";
import { formatStamp, pacificDayNumber } from "@/lib/format";
import { lyricForDay } from "@/lib/lyric-types";
import { listLyrics } from "@/lib/lyrics";
import { publishedListicles, publishedPinned, publishedPosts, publishedRecentSongs, publishedSongOnDay } from "@/lib/published";
import { pollViews } from "@/lib/polls";
import { isVoterId, VOTER_COOKIE } from "@/lib/voter";

export const dynamic = "force-dynamic";

function leadExcerpt(post: Post) {
  const paragraph = post.blocks.find((block) => block.type === "p")?.text ?? post.dek;
  const sentences = paragraph.match(/[^.!?]+[.!?]+/g);
  if (!sentences || sentences.length < 2) return post.dek;
  return sentences.slice(0, 3).join(" ").trim();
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
  const year = listicles.find((piece) => piece.slug === BEST_OF_2026.slug) ?? BEST_OF_2026;
  const [lead, ...rest] = posts.slice(0, 3);
  const watching = VIDEOS[0];
  const [indie, turn] = PLAYLIST_PIECES;

  return (
    <div className="page">
      <YearCenterpiece piece={year} />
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
        <article className="card lately-feature">
          {lead.media ? <Sleeve src={coverFor(lead.media.spotifyId)} alt={`${lead.artist} - ${lead.work}`} /> : null}
          <div className="lately-copy">
            <p className="kicker">
              {CATEGORY_LABEL[lead.category]} · {formatStamp(lead.date)}
            </p>
            <h3>
              <Link href={`/reviews/${lead.slug}`}>{lead.title}</Link>
            </h3>
            <p className="byline">
              {lead.artist} - {lead.work}
            </p>
            <p>{leadExcerpt(lead)}</p>
            <div className="card-foot">
              {lead.category === "review" ? <Rating rating={lead.rating} compact /> : null}
              <Link className="text-link" href={`/reviews/${lead.slug}`}>
                Read it
              </Link>
            </div>
          </div>
        </article>
        <div className="lately-row">
          {rest.map((post) => (
            <article key={post.slug} className="card">
              {post.media ? <Sleeve src={coverFor(post.media.spotifyId)} alt={`${post.artist} - ${post.work}`} /> : null}
              <p className="kicker">
                {CATEGORY_LABEL[post.category]} · {formatStamp(post.date)}
              </p>
              <h3>
                <Link href={`/reviews/${post.slug}`}>{post.title}</Link>
              </h3>
              <p className="byline">
                {post.artist} - {post.work}
              </p>
              <p>{post.dek}</p>
              <div className="card-foot">
                {post.category === "review" ? <Rating rating={post.rating} compact /> : null}
                <Link className="text-link" href={`/reviews/${post.slug}`}>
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
