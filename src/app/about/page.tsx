import type { Metadata } from "next";
import Link from "next/link";
import { BANDS } from "@/lib/content";

const LASTFM = "https://www.last.fm/user/mmbizz";

const TOP_ARTISTS: { name: string; scrobbles: string }[] = [
  { name: "Tegan and Sara", scrobbles: "6,032" },
  { name: "Fiona Apple", scrobbles: "1,919" },
  { name: "Death Cab for Cutie", scrobbles: "1,913" },
  { name: "Radiohead", scrobbles: "1,753" },
  { name: "St. Vincent", scrobbles: "1,718" },
  { name: "Cold War Kids", scrobbles: "1,171" },
  { name: "Phoenix", scrobbles: "1,109" },
  { name: "Phantom Planet", scrobbles: "1,089" },
  { name: "The Beatles", scrobbles: "1,066" },
  { name: "Guster", scrobbles: "1,053" },
  { name: "Vampire Weekend", scrobbles: "984" },
  { name: "Sleater-Kinney", scrobbles: "978" },
  { name: "Modest Mouse", scrobbles: "814" },
  { name: "Led Zeppelin", scrobbles: "806" },
  { name: "Beyoncé", scrobbles: "791" },
  { name: "Red Hot Chili Peppers", scrobbles: "760" },
  { name: "The National", scrobbles: "759" },
  { name: "Arcade Fire", scrobbles: "718" },
  { name: "Bully", scrobbles: "711" },
  { name: "Ra Ra Riot", scrobbles: "690" },
];

const ALSO_LOVED = [
  "Courtney Barnett",
  "Broken Social Scene",
  "Pavement",
  "Rilo Kiley",
  "Speedy Ortiz",
  "Charli xcx",
  "Big Thief",
  "The Corin Tucker Band",
  "Metric",
  "Grizzly Bear",
  "Yeah Yeah Yeahs",
  "This Is Lorelei",
  "Grace Ives",
  "Wet Leg",
  "Wednesday",
  "Momma",
];

export const metadata: Metadata = {
  title: "About",
  description: "Melissa on Words and Guitar, and the Last.fm chart she has been scrobbling since April 22, 2010.",
};

export default function AboutPage() {
  return (
    <div className="page">
      <h1 className="page-title">About</h1>
      <div className="about-grid">
        <div className="prose">
          <p>
            Melissa here. From 2009 to 2013 I kept a music blog called The Shizz w/ MMbizz. It covered indie, alt, and
            classic rock in a voice that was sharp, funny, and allergic to pretension. Song of the Day. Album and track
            reviews. <Link href="/listicles">Year-end lists</Link>. Essays. Polls. The point was to talk like a person who had just heard
            something and needed someone else to hear it too.
          </p>
          <p>
            Words and Guitar is the 2026 version of that habit, named for the Sleater-Kinney song because the job
            really is that plain. Words, and guitar. I like web design, so the zine is allowed to look like it was
            pasted up after midnight, but the writing still has to say whether the song is any good.
          </p>
          <p>
            The listening has a paper trail. I’ve been scrobbling on{" "}
            <a href={LASTFM} target="_blank" rel="noopener noreferrer">
              Last.fm
            </a>{" "}
            since April 22, 2010, as{" "}
            <a href={LASTFM} target="_blank" rel="noopener noreferrer">
              mmbizz
            </a>
            : 115,455 plays across 5,120 artists. Tegan and Sara are at 6,032, which is not a close race. Fiona Apple
            and Death Cab for Cutie are the next two, 1,919 and 1,913, close enough to argue about over one afternoon.
            Guster is in the top ten. That is the whole case against guilty pleasures.
          </p>
          <blockquote className="pull">If it moves you, it counts. If it only photographs well, it doesn’t.</blockquote>
          <p>
            There’s no custom domain yet. That’s fine. A blog can live in a browser before it lives on a vanity URL.
            Start with <Link href="/song-of-the-day">today’s song</Link>, read the{" "}
            <Link href="/reviews/dig-me-out">Dig Me Out piece</Link>, or go argue in the{" "}
            <Link href="/polls">polls</Link>. The longer “why I’m back” piece is also a post, filed under{" "}
            <Link href="/reviews/why-the-blog-came-back">Essays</Link>.
          </p>
        </div>
        <aside>
          <div className="scrap">
            <p className="kicker">Sticker sheet</p>
            <ul className="stickers">
              {BANDS.map((band) => (
                <li key={band}>{band}</li>
              ))}
            </ul>
          </div>
          <div className="scrap gap-top">
            <p className="kicker">House rules</p>
            <ul className="rules">
              <li>
                <strong>Say if it’s good.</strong> A vibe is not a review.
              </li>
              <li>
                <strong>No guilty pleasures.</strong> If you love it, own it. Guster included.
              </li>
              <li>
                <strong>Specific beats impressive.</strong> Name the song. Name the feeling.
              </li>
              <li>
                <strong>If you’d dub it, it belongs here.</strong> That’s the whole rating system.
              </li>
            </ul>
          </div>
        </aside>
      </div>
      <section className="scrobble" aria-labelledby="scrobble-title">
        <div className="section-head">
          <h2 id="scrobble-title">The scrobble sheet</h2>
          <a href={LASTFM} target="_blank" rel="noopener noreferrer">
            last.fm/user/mmbizz
          </a>
        </div>
        <dl className="scrobble-stats">
          <div>
            <dt>Scrobbles</dt>
            <dd>115,455</dd>
          </div>
          <div>
            <dt>Artists</dt>
            <dd>5,120</dd>
          </div>
          <div>
            <dt>Since</dt>
            <dd>April 22, 2010</dd>
          </div>
        </dl>
        <p className="kicker">All-time top 20</p>
        <ol className="scrobble-chart">
          {TOP_ARTISTS.map((artist, index) => (
            <li key={artist.name}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{artist.name}</strong>
              <em>{artist.scrobbles}</em>
            </li>
          ))}
        </ol>
        <p className="kicker gap-top">Also in the top 100</p>
        <ul className="stickers">
          {ALSO_LOVED.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
