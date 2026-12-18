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
        <p>Song of the Day, reviews, listicles, playlists, polls, and essays. Indie, alt, classic, and whoever is loud this year.</p>
      </div>
      <div>
        <p className="kicker">Corrections</p>
        <p>
          Guster is not a guilty pleasure. That phrase is retired.{" "}
          <Link href="/about">The longer note is here.</Link>
        </p>
      </div>
    </footer>
  );
}
