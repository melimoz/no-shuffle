import { Player } from "./Player";
import { formatStamp } from "@/lib/format";
import type { PresentedSong } from "@/lib/content";

export function SongFeature({ song, level = "h2" }: { song: PresentedSong; level?: "h1" | "h2" }) {
  const Title = level;
  return (
    <article className="hero">
      <div className="hero-copy scrap">
        <div className="tape" aria-hidden="true" />
        <p className="sticker">Song of the day · {formatStamp(song.iso)}</p>
        <p className="kicker">
          {song.artist} · {song.album} · {song.year}
        </p>
        <Title>{song.title}</Title>
        {song.commentary.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <ul className="tags">
          {song.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      </div>
      <Player title={song.title} kind="track" spotify={song.spotify} apple={song.apple} eager />
    </article>
  );
}
