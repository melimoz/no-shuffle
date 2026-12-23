import type { Metadata } from "next";
import Link from "next/link";
import { RichText } from "@/components/RichText";
import { SitePlayer } from "@/components/SitePlayer";
import { publishedAbout, publishedSiteSettings } from "@/lib/published";
import { AUTHOR_EMAIL, SITE_EMAIL } from "@/lib/site";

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

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const about = await publishedAbout();
  return { title: "About", description: about.description, alternates: { canonical: "/about" } };
}

export default async function AboutPage() {
  const [about, settings] = await Promise.all([publishedAbout(), publishedSiteSettings()]);

  const normalize = (name: string) => name.trim().toLowerCase();
  const stickerSet = new Set(settings.stickers.map(normalize));
  const nowAlsoUnique = settings.nowAlso.filter((name) => !stickerSet.has(normalize(name)));
  const seenSoFar = new Set([
    ...stickerSet,
    ...nowAlsoUnique.map(normalize),
    ...settings.ledgerChart.map((a) => normalize(a.name)),
  ]);
  const ledgerAlsoUnique = settings.ledgerAlso.filter((name) => !seenSoFar.has(normalize(name)));

  return (
    <div className="page">
      <p className="kicker">{settings.aboutKicker}</p>
      <h1 className="page-title">{settings.aboutTitle}</h1>
      <div className="about-intro">
        <div className="prose">
          {about.paragraphs.map((paragraph, index) => (
            <p key={`${index}-${paragraph.slice(0, 24)}`}>
              <RichText text={paragraph} />
            </p>
          ))}
          <blockquote
            className="pull"
            style={{ marginTop: "1.4rem", marginBottom: "1.4rem" }}
          >
            <RichText text={settings.pull} />
          </blockquote>
          <p className="byline" style={{ marginTop: "0.25rem", lineHeight: 1.6 }}>
            Write to Melissa at{" "}
            <a href={`mailto:${AUTHOR_EMAIL}`} style={{ color: "var(--moss-deep)", fontWeight: 600 }}>
              {AUTHOR_EMAIL}
            </a>
            , or general notes to{" "}
            <a href={`mailto:${SITE_EMAIL}`} style={{ color: "var(--moss-deep)", fontWeight: 600 }}>
              {SITE_EMAIL}
            </a>
            .
          </p>
        </div>
        <figure className="about-photo">
          <img src={settings.aboutPhoto} alt={settings.aboutPhotoAlt} width={1400} height={1050} />
          <figcaption>{settings.aboutCaption}</figcaption>
        </figure>
      </div>
      <section className="sticker-band" aria-label="Sticker sheet">
        <p className="kicker">{settings.stickerKicker}</p>
        <ul className="stickers">
          {settings.stickers.map((band) => (
            <li key={band}>{band}</li>
          ))}
        </ul>
      </section>
      <section className="now-board" aria-labelledby="now-title">
        <div className="section-head">
          <h2 id="now-title">{settings.nowHeading}</h2>
          <Link href="/listicles">{settings.nowLink}</Link>
        </div>
        <p className="lede">
          <RichText text={settings.nowIntro} />
        </p>
        <div className="now-grid">
          {NOW.map((item) => (
            <Link
              key={item.year}
              className="now-card"
              href={item.href}
              style={{ display: "flex", flexDirection: "column" }}
            >
              <span>{item.kicker}</span>
              <em>{item.year}</em>
              <strong>{item.title}</strong>
              <span style={{ marginTop: "auto", paddingTop: "0.35rem" }}>{item.artist}</span>
            </Link>
          ))}
        </div>
        {nowAlsoUnique.length > 0 ? (
          <>
            <p className="kicker gap-top">{settings.nowAlsoLabel}</p>
            <ul className="stickers">
              {nowAlsoUnique.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          </>
        ) : null}
      </section>
      {settings.ledgerVisible ? (
        <section className="scrobble" aria-labelledby="scrobble-title">
          <div className="section-head">
            <h2 id="scrobble-title">{settings.ledgerHeading}</h2>
            <a href={LASTFM} target="_blank" rel="noopener noreferrer">
              last.fm/user/mmbizz
            </a>
          </div>
          <p className="lede">
            <RichText text={settings.ledgerIntro} />
          </p>
          <dl className="scrobble-stats">
            <div>
              <dt>Scrobbles</dt>
              <dd>{settings.ledgerScrobbles}</dd>
            </div>
            <div>
              <dt>Artists</dt>
              <dd>{settings.ledgerArtists}</dd>
            </div>
            <div>
              <dt>Since</dt>
              <dd>{settings.ledgerSince}</dd>
            </div>
          </dl>
          <p className="kicker">{settings.ledgerKicker}</p>
          <ol className="scrobble-chart">
            {settings.ledgerChart.map((artist, index) => (
              <li key={`${artist.name}-${index}`}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <strong>{artist.name}</strong>
                <em>{artist.scrobbles}</em>
              </li>
            ))}
          </ol>
          {ledgerAlsoUnique.length > 0 ? (
            <>
              <p className="kicker gap-top">{settings.ledgerAlsoLabel}</p>
              <ul className="stickers">
                {ledgerAlsoUnique.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            </>
          ) : null}
        </section>
      ) : null}
      <SitePlayer />
    </div>
  );
}
