import type { Metadata } from "next";
import Link from "next/link";
import { RichText } from "@/components/RichText";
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
      <div className="about-intro">
        <div className="prose">
          {about.paragraphs.map((paragraph, index) => (
            <p key={`${index}-${paragraph.slice(0, 24)}`}>
              <RichText text={paragraph} />
            </p>
          ))}
          <blockquote className="pull">
            <RichText text={about.pull} />
          </blockquote>
        </div>
        <figure className="about-photo">
          <img
            src="/images/melissa-bk-bridge.jpg"
            alt="Melissa Shain walking across the Brooklyn Bridge at night"
            width={1400}
            height={1050}
          />
          <figcaption>
            Walking across the Brooklyn Bridge in my favorite Waxahatchee shirt after seeing Sylvan Esso at Brooklyn Paramount, October 2026.
          </figcaption>
        </figure>
      </div>
      <section className="sticker-band" aria-label="Sticker sheet">
        <p className="kicker">Sticker sheet</p>
        <ul className="stickers">
          {STICKERS.map((band) => (
            <li key={band}>{band}</li>
          ))}
        </ul>
      </section>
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
