import Link from "next/link";
import { FollowBox } from "@/components/FollowBox";
import { AUTHOR } from "@/lib/author";

const LINKS = [
  { href: "/reviews", label: "Reviews" },
  { href: "/playlists", label: "Playlists" },
  { href: "/submit", label: "Submit" },
  { href: "/archive", label: "Archive" },
  { href: "/about", label: "About" },
  { href: "/rss.xml", label: "RSS" },
  { href: "/studio", label: "Studio" },
];

export function Footer() {
  return (
    <footer className="site-foot">
      <div className="site-foot-inner">
        <FollowBox />
        <div className="foot-sign">
          <div>
            <p className="foot-logo">
              <Link href="/" aria-label="No Shuffle">
                <span className="logo-no">No</span> <span className="logo-shuffle">Shuffle</span>
              </Link>
            </p>
            <p className="foot-tag">Songs, in the order I put them.</p>
          </div>
          <nav className="foot-nav" aria-label="Footer">
            {LINKS.map((link) => (
              <Link key={link.href} href={link.href}>
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="foot-bar">
          <p>
            {AUTHOR} · © 2026 No Shuffle
          </p>
          <p>noshuffle.net</p>
        </div>
      </div>
    </footer>
  );
}
