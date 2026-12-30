import Link from "next/link";
import { FollowBox } from "@/components/FollowBox";
import { SITE_EMAIL, SOCIAL_LINKS } from "@/lib/site";

const LINKS = [
  { href: "/reviews", label: "Reviews" },
  { href: "/listicles", label: "Best Of" },
  { href: "/song-of-the-day", label: "On Rotation" },
  { href: "/playlists", label: "Playlists" },
  { href: "/games", label: "Games" },
  { href: "/artists", label: "Artists" },
  { href: "/videos", label: "Videos" },
  { href: "/submit", label: "Submit" },
  { href: "/archive", label: "Archive" },
  { href: "/about", label: "About" },
];

export function Footer({
  tagline,
  signoff,
  followKicker,
  followHeading,
  followBlurb,
}: {
  tagline: string;
  signoff: string;
  followKicker: string;
  followHeading: string;
  followBlurb: string;
}) {
  return (
    <footer className="site-foot">
      <div className="site-foot-inner">
        <FollowBox kicker={followKicker} heading={followHeading} blurb={followBlurb} />
        <div className="foot-sign">
          <div>
            <p className="foot-logo">
              <Link href="/" aria-label="No Shuffle">
                <span className="logo-no">No</span> <span className="logo-shuffle">Shuffle</span>
              </Link>
            </p>
            <p className="foot-tag">{tagline}</p>
            <p className="foot-tag">
              <a href={`mailto:${SITE_EMAIL}`}>{SITE_EMAIL}</a>
            </p>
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
          <p>{signoff}</p>
          <p className="foot-bar-right">
            {SOCIAL_LINKS.map((link) => (
              <span key={link.href}>
                <a href={link.href} target="_blank" rel="noopener noreferrer">
                  {link.label}
                </a>
                <span aria-hidden="true"> · </span>
              </span>
            ))}
            <a href="/rss.xml">RSS</a>
            <span aria-hidden="true"> · </span>
            <span>noshuffle.net</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
