import Link from "next/link";
import { FollowBox } from "@/components/FollowBox";
import { AUTHOR } from "@/lib/author";

export function Footer() {
  return (
    <footer>
      <FollowBox />
      <div className="colophon">
      <div>
        <p className="kicker">Colophon</p>
        <p>No Shuffle. {AUTHOR}, still. noshuffle.net.</p>
      </div>
      <div>
        <p className="kicker">What’s here</p>
        <p>Reviews, the Best Ofs, what’s on rotation, playlists, videos, and the old blog in the archive.</p>
      </div>
      <div>
        <p className="kicker">Also</p>
        <p className="footer-links">
          <Link href="/about">About</Link>
          <Link href="/submit">Submit</Link>
          <Link href="/studio">Studio</Link>
        </p>
      </div>
      </div>
    </footer>
  );
}
