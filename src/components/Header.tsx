"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const LINKS = [
  { href: "/reviews", label: "Reviews" },
  { href: "/listicles", label: "Best Of" },
  { href: "/song-of-the-day", label: "On Rotation" },
  { href: "/playlists", label: "Playlists" },
  { href: "/videos", label: "Videos" },
  { href: "/archive", label: "Archive" },
  { href: "/about", label: "About" },
];

function current(path: string, href: string) {
  if (href === "/") return path === "/";
  return path === href || path.startsWith(`${href}/`);
}

export function Header({ slogan }: { slogan: string }) {
  const path = usePathname();
  const router = useRouter();
  const home = path === "/";
  const Title = home ? "h1" : "p";
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSearchOpen(false);
  }, [path]);

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && searchOpen) {
        setSearchOpen(false);
        return;
      }
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      setSearchOpen(true);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [searchOpen]);

  return (
    <header className={home ? "mast mast-home" : "mast"}>
      <div className="issue-row">
        <p>{slogan}</p>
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
        <div className="nav-actions">
          <button
            type="button"
            className={searchOpen || path === "/search" ? "nav-search-btn is-active" : "nav-search-btn"}
            aria-label={searchOpen ? "Close search" : "Search site"}
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((open) => !open)}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </button>
          <Link className="nav-submit" href="/submit" aria-current={current(path, "/submit") ? "page" : undefined}>
            Submit
          </Link>
        </div>
      </nav>
      {searchOpen ? (
        <form
          className="mast-search"
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            const cleaned = query.trim();
            setSearchOpen(false);
            router.push(cleaned ? `/search?q=${encodeURIComponent(cleaned)}` : "/search");
          }}
        >
          <label className="sr-only" htmlFor="mast-search-input">
            Search No Shuffle
          </label>
          <input
            ref={inputRef}
            id="mast-search-input"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search reviews, artists, playlists, archive..."
          />
          <button type="submit">Search</button>
        </form>
      ) : null}
    </header>
  );
}
