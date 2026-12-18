import type { Metadata } from "next";
import Link from "next/link";
import { LiveFrame } from "@/components/Sleeve";
import { PHOTOS } from "@/lib/artwork";
import { AUTHOR } from "@/lib/author";
import { publishedAbout } from "@/lib/published";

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

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const about = await publishedAbout();
  return { title: "About", description: about.description };
}

export default async function AboutPage() {
  const about = await publishedAbout();
  return (
    <div className="page">
      <p className="kicker">{AUTHOR}</p>
      <h1 className="page-title">About</h1>
      <div className="about-grid">
        <div className="prose">
          {about.custom ? (
            <>
              {about.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <blockquote className="pull">
                <p>{about.pull}</p>
              </blockquote>
            </>
          ) : (
            <>
          <p>
            Hey, it’s Melissa Shain. From 2009 to 2013 I kept a music blog called The Shizz w/ MMbizz. Song of the day,
            reviews, <Link href="/listicles">year-end lists</Link>, the occasional essay, and a poll if I wanted to be told I was wrong.
            The old posts are in the <Link href="/archive">archive</Link>, dates and all. Some of them say “roflkopter.” I am leaving that alone.
          </p>
          <p>
            No Shuffle is me doing it again in 2026. I pick the order. I don’t want the player skipping ahead of the
            song I put first. I like making the page look like a thing you could leave on a table, but the writing
            still has to say whether the song is any good. Did I miss your favorite? I probably did. Sorry!
          </p>
          <p>
            What I’m actually playing: Best of 2026 so far opens with Grace Ives, “Dance With Me.” 2025 opens with
            Wednesday, “Wound Up Here (By Holdin On).” 2024 opens with Charli xcx, “Sympathy is a knife.” Also in
            heavy rotation: Geese, Ratboys, Courtney Barnett, Aldous Harding, This Is Lorelei, Waxahatchee, Japanese
            Breakfast, Wet Leg. That’s what I’ve actually been playing, a playlist with opinions attached.
          </p>
          <p>
            <a href={LASTFM} target="_blank" rel="noopener noreferrer">
              Last.fm
            </a>{" "}
            is the other paper trail, and it has a hole in the middle. I’ve been scrobbling as{" "}
            <a href={LASTFM} target="_blank" rel="noopener noreferrer">
              mmbizz
            </a>{" "}
            since April 22, 2010: 115,455 plays across 5,120 artists. Then I lapsed for years, and I still forget to
            hit scrobble. The all-time chart is piled with the original blog era. Tegan and Sara’s 6,032 lives there,
            with Fiona Apple and Death Cab for Cutie just behind, because those were the years the logger was awake.
            Guster is in that top ten too. I still love those records. They are just not what 2026 sounds like over here.
          </p>
          <blockquote className="pull">If I restart it, it counts. If I only think it would look good on a list, it doesn’t.</blockquote>
          <p>
            There’s no custom domain yet. A blog can live in a browser. Start with{" "}
            <Link href="/song-of-the-day">today’s song</Link>, read the{" "}
            <Link href="/reviews/dance-with-me">Dance With Me piece</Link>, or <Link href="/polls">take the poll</Link>.
            I wrote a whole thing about ranking a year while it’s still happening, under{" "}
            <Link href="/reviews/ranking-while-its-still-2026">Essays</Link>.
          </p>
            </>
          )}
        </div>
        <aside>
          <LiveFrame photo={PHOTOS.about} />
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
                <strong>Say if it’s good.</strong> Don’t just tell me it has a mood.
              </li>
              <li>
                <strong>No guilty pleasures.</strong> If I love it, I put it on the list. Including the pop songs.
              </li>
              <li>
                <strong>Name the song.</strong> A riff, a chorus, a drum fill. Something I could point at.
              </li>
              <li>
                <strong>Second play or it doesn’t count.</strong> The stamp is the call. A skip count is for a whole album or EP.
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
