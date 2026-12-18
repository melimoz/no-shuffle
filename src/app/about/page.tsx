import type { Metadata } from "next";
import Link from "next/link";

const STICKERS = [
  "Grace Ives",
  "Westside Cowboy",
  "Ratboys",
  "Courtney Barnett",
  "Aldous Harding",
  "Charli xcx",
  "Sylvan Esso",
  "feeble little horse",
  "Man/Woman/Chainsaw",
  "This Is Lorelei",
  "Mitski",
  "Friko",
];

const LASTFM = "https://www.last.fm/user/mmbizz";

const NOW = [
  {
    year: "2026",
    kicker: "Best of 2026 so far",
    href: "/listicles/best-of-2026-so-far",
    artist: "Grace Ives",
    title: "Dance With Me",
  },
  {
    year: "2025",
    kicker: "Best of 2025",
    href: "/listicles/best-of-2025",
    artist: "Wednesday",
    title: "Wound Up Here (By Holdin On)",
  },
  {
    year: "2024",
    kicker: "Best of 2024",
    href: "/listicles/best-of-2024",
    artist: "Charli xcx",
    title: "Sympathy is a knife",
  },
];

const NOW_ALSO = [
  "Grace Ives",
  "Wednesday",
  "Charli xcx",
  "Geese",
  "Ratboys",
  "Courtney Barnett",
  "Aldous Harding",
  "This Is Lorelei",
  "Waxahatchee",
  "Japanese Breakfast",
  "Wet Leg",
];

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
  description:
    "Melissa on Words and Guitar. The Best Of lists are the current rotation. Last.fm is the long archive, scrobbling since April 22, 2010.",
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
            The list I trust for right now is the Best Ofs. 2026 so far opens with Grace Ives, “Dance With Me.” 2025
            opens with Wednesday, “Wound Up Here (By Holdin On).” 2024 opens with Charli xcx, “Sympathy is a knife.”
            Geese, Ratboys, Courtney Barnett, Aldous Harding, This Is Lorelei, Waxahatchee, Japanese Breakfast, Wet
            Leg: that is the current rotation.
          </p>
          <p>
            <a href={LASTFM} target="_blank" rel="noopener noreferrer">
              Last.fm
            </a>{" "}
            is the other paper trail, and it is an archive with a hole in the middle. I’ve been scrobbling as{" "}
            <a href={LASTFM} target="_blank" rel="noopener noreferrer">
              mmbizz
            </a>{" "}
            since April 22, 2010: 115,455 plays across 5,120 artists. Then I lapsed for years, and I still forget to
            hit scrobble. The all-time chart is piled with the original blog era. Tegan and Sara’s 6,032 lives there,
            with Fiona Apple and Death Cab for Cutie just behind, because those were the years the logger was awake.
            Guster is in that top ten too. I still love the records. The 2026 list is a different stack.
          </p>
          <blockquote className="pull">If it moves you, it counts. If it only photographs well, it doesn’t.</blockquote>
          <p>
            There’s no custom domain yet. That’s fine. A blog can live in a browser before it lives on a vanity URL.
            Start with <Link href="/song-of-the-day">today’s song</Link>, read the{" "}
            <Link href="/reviews/dance-with-me">Dance With Me piece</Link>, or go argue in the{" "}
            <Link href="/polls">polls</Link>. The note on ranking a year while it is still open is filed under{" "}
            <Link href="/reviews/ranking-while-its-still-2026">Essays</Link>.
          </p>
        </div>
        <aside>
          <div className="scrap">
            <p className="kicker">Sticker sheet</p>
            <ul className="stickers">
              {STICKERS.map((band) => (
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
                <strong>No guilty pleasures.</strong> If it’s on the 2026 list, own it.
              </li>
              <li>
                <strong>Specific beats impressive.</strong> Name the song. Name the feeling.
              </li>
              <li>
                <strong>If it earns a second play, it belongs here.</strong> The stamp is the verdict. The skip count is the fine print.
              </li>
            </ul>
          </div>
        </aside>
      </div>
      <section className="now-board" aria-labelledby="now-title">
        <div className="section-head">
          <h2 id="now-title">Right now</h2>
          <Link href="/listicles">The Best Ofs</Link>
        </div>
        <p className="lede">Number ones from the lists I actually rank. This is the 2024–2026 ear.</p>
        <div className="now-grid">
          {NOW.map((item) => (
            <Link key={item.year} className="now-card" href={item.href}>
              <span>{item.kicker}</span>
              <em>{item.year}</em>
              <strong>{item.title}</strong>
              <span>{item.artist}</span>
            </Link>
          ))}
        </div>
        <p className="kicker gap-top">Also up in those lists</p>
        <ul className="stickers">
          {NOW_ALSO.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
      </section>
      <section className="scrobble" aria-labelledby="scrobble-title">
        <div className="section-head">
          <h2 id="scrobble-title">The old ledger</h2>
          <a href={LASTFM} target="_blank" rel="noopener noreferrer">
            last.fm/user/mmbizz
          </a>
        </div>
        <p className="lede">
          115,455 scrobbles since April 22, 2010, skewed toward the original blog. A multi-year lapse, and a habit of
          not always scrobbling now, means this chart remembers 2011 louder than it hears 2026.
        </p>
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
        <p className="kicker">All-time top 20, blog era included</p>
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
