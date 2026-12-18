import Link from "next/link";

export function Footer() {
  return (
    <footer className="colophon">
      <div>
        <p className="kicker">Colophon</p>
        <p>Words and Guitar. Edited by Melissa. Printed in the browser, on purpose, with no custom domain yet.</p>
      </div>
      <div>
        <p className="kicker">The beat</p>
        <p>Song of the Day, 2026 reviews, listicles, playlists, polls, and essays. The current ear is the year still open.</p>
      </div>
      <div>
        <p className="kicker">Corrections</p>
        <p>
          The 2026 list is the current ear. The Last.fm chart is the old ledger.{" "}
          <Link href="/about">The longer note is here.</Link>
        </p>
      </div>
    </footer>
  );
}
