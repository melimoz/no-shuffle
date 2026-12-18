"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AUTHOR } from "@/lib/author";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/reviews", label: "Reviews" },
  { href: "/listicles", label: "Listicles" },
  { href: "/song-of-the-day", label: "Song of the Day" },
  { href: "/playlists", label: "Playlists" },
  { href: "/videos", label: "Videos" },
  { href: "/polls", label: "Polls" },
  { href: "/archive", label: "Archive" },
  { href: "/about", label: "About" },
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
        <p>Vol. II · No. 1 · Est. 2009 · Still free in the browser</p>
      </div>
      <Title className="logo">
        <Link href="/">
          <span>Words</span>
          <span className="logo-and">and</span>
          <span className="logo-guitar">Guitar</span>
        </Link>
      </Title>
      <p className="subhead">
        Hi, it’s {AUTHOR}. Same habit as The Shizz, except the songs are from this year and I’m still ranking them
        while 2026 is open. Did I miss yours? I probably did. Sorry!
      </p>
      <nav className="nav-scroll" aria-label="Sections">
        {LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            aria-current={current(path, link.href) ? "page" : undefined}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
