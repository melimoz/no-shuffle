import Link from "next/link";
import { cookies } from "next/headers";
import { PollBoard } from "@/components/PollBoard";
import { Rating } from "@/components/Rating";
import { SongFeature } from "@/components/SongFeature";
import { YearCenterpiece } from "@/components/YearCenterpiece";
import { BEST_OF_2026, PLAYLIST_PIECES } from "@/lib/catalog";
import { CATEGORY_LABEL, POSTS, YEAR_SO_FAR, songOnDay } from "@/lib/content";
import { formatStamp } from "@/lib/format";
import { pollViews } from "@/lib/polls";
import { isVoterId, VOTER_COOKIE } from "@/lib/voter";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const jar = await cookies();
  const voter = jar.get(VOTER_COOKIE)?.value ?? null;
  const polls = await pollViews(isVoterId(voter) ? voter : null);
  const song = songOnDay();
  const latest = POSTS.slice(0, 3);
  const [indie, turn] = PLAYLIST_PIECES;

  return (
    <div className="page">
      <YearCenterpiece piece={BEST_OF_2026} />
      <SongFeature song={song} />
      <div className="section-head">
        <h2>The stack</h2>
        <Link href="/reviews">All the writing</Link>
      </div>
      <div className="mosaic">
        {latest.map((post, index) => (
          <article key={post.slug} className={index === 0 ? "card lead" : "card"}>
            <p className="kicker">
              {CATEGORY_LABEL[post.category]} · {formatStamp(post.date)}
            </p>
            <h3>
              <Link href={`/reviews/${post.slug}`}>{post.title}</Link>
            </h3>
            <p className="byline">
              {post.artist} — {post.work}
            </p>
            <p>{post.dek}</p>
            <div className="card-foot">
              <Rating rating={post.rating} compact />
              <Link className="text-link" href={`/reviews/${post.slug}`}>
                Read it
              </Link>
            </div>
          </article>
        ))}
      </div>
      <div className="section-head">
        <h2>House favorites</h2>
        <Link href="/song-of-the-day">Daily archive</Link>
      </div>
      <ol className="tally">
        {YEAR_SO_FAR.map((item, index) => (
          <li key={item.title}>
            <Link href={item.href}>
              <em>0{index + 1}</em>
              <strong>{item.title}</strong>
              <span>{item.artist}</span>
              <span>{item.note}</span>
            </Link>
          </li>
        ))}
      </ol>
      <div className="section-head">
        <h2>Argue in public</h2>
        <Link href="/polls">All three polls</Link>
      </div>
      <div className="split">
        <PollBoard polls={polls} featured="sleaze-throwback" />
        <aside className="playlist-tease">
          <p className="sticker">Playlists</p>
          <h2>
            {indie.title}. {turn.title}.
          </h2>
          <p>
            {indie.trackCount} tracks in {indie.title}, {turn.trackCount} in {turn.title}. Her order, Spotify players,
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
