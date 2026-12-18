import { Player } from "./Player";
import { Sleeve } from "./Sleeve";
import { AUTHOR } from "@/lib/author";
import { formatStamp } from "@/lib/format";
import type { PresentedSong } from "@/lib/content";

export function SongFeature({ song, level = "h2" }: { song: PresentedSong; level?: "h1" | "h2" }) {
  const Title = level;
  return (
    <article className="hero">
      <div className="hero-copy scrap">
        <div className="tape" aria-hidden="true" />
        <Sleeve src={song.cover} alt={`${song.artist} — ${song.title}`} />
        <p className="sticker">Song of the day · {formatStamp(song.iso)}</p>
        <p className="byline">{AUTHOR}</p>
        <p className="kicker">
          {song.artist} · {song.year} · {song.list}
        </p>
        <Title>{song.title}</Title>
        {song.commentary.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        {song.youtubeId ? (
          <p>
            <a href={`https://www.youtube.com/watch?v=${song.youtubeId}`} target="_blank" rel="noopener noreferrer">
              Watch the video
            </a>
          </p>
        ) : null}
        <ul className="tags">
          {song.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      </div>
      <Player title={song.title} kind={song.kind ?? "track"} spotify={song.spotify} apple={song.apple} eager />
    </article>
  );
}
