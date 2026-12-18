import Link from "next/link";
import { AUTHOR } from "@/lib/author";

export function Footer() {
  return (
    <footer className="colophon">
      <div>
        <p className="kicker">Colophon</p>
        <p>No Shuffle. {AUTHOR}, still. No custom domain yet, which is very on-brand for me.</p>
      </div>
      <div>
        <p className="kicker">What’s here</p>
        <p>Song of the day, 2026 reviews, the Best Ofs, two playlists, the videos, polls, and the old blog in the archive.</p>
      </div>
      <div>
        <p className="kicker">If you’re lost</p>
        <p>
          The 2026 list is what I’m playing now. Last.fm remembers 2011 louder.{" "}
          <Link href="/about">I explain it here.</Link> <Link href="/studio">Studio</Link>
        </p>
      </div>
    </footer>
  );
}
