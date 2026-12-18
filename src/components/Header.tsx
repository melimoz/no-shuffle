"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/reviews", label: "Reviews" },
  { href: "/listicles", label: "Listicles" },
  { href: "/song-of-the-day", label: "Song of the Day" },
  { href: "/playlists", label: "Playlists" },
  { href: "/polls", label: "Polls" },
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
        <p>Vol. II · No. 1 · Est. 2009 · Free in the browser</p>
        <div className="barcode" aria-hidden="true" />
      </div>
      <Title className="logo">
        <Link href="/">
          <span>Words</span>
          <span className="logo-and">and</span>
          <span className="logo-guitar">Guitar</span>
        </Link>
      </Title>
      <p className="subhead">
        Sharp, funny, zero pretension. The 2026 revival of The Shizz w/ MMbizz — indie, alt, and the
        classic rock still worth another play.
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
