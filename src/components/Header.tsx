"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/reviews", label: "Reviews" },
  { href: "/listicles", label: "Best Of" },
  { href: "/song-of-the-day", label: "On Rotation" },
  { href: "/playlists", label: "Playlists" },
  { href: "/submit", label: "Submit" },
  { href: "/videos", label: "Videos" },
  { href: "/archive", label: "Archive" },
];

function current(path: string, href: string) {
  if (href === "/") return path === "/";
  return path === href || path.startsWith(`${href}/`);
}

export function Header() {
  const path = usePathname();
  const home = path === "/";
  const Title = home ? "h1" : "p";

  return (
    <header className={home ? "mast mast-home" : "mast"}>
      <div className="issue-row">
        <p>Vol. II · No. 1 · Est. 2009 · Reshuffled for 2027</p>
      </div>
      <Title className="logo">
        <Link href="/" aria-label="No Shuffle">
          <span className="logo-no">No</span>
          <span className="logo-shuffle">Shuffle</span>
        </Link>
      </Title>
      <nav className="nav-scroll" aria-label="Sections">
        <div className="nav-main">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={current(path, link.href) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </div>
        <Link className="nav-about" href="/about" aria-current={current(path, "/about") ? "page" : undefined}>
          About
        </Link>
      </nav>
    </header>
  );
}
