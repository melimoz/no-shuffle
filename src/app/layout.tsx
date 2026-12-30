import type { Metadata, Viewport } from "next";
import Link from "next/link";
import Script from "next/script";
import type { ReactNode } from "react";
import { Anton, IBM_Plex_Mono, Instrument_Sans, Newsreader } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { AUTHOR } from "@/lib/author";
import { publishedBanner, publishedSiteSettings } from "@/lib/published";
import { SITE_NAME, SITE_ORIGIN } from "@/lib/site";
import "./globals.css";

const display = Anton({ subsets: ["latin"], weight: "400", variable: "--font-display" });
const black = Instrument_Sans({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-black" });
const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
});
const serif = Newsreader({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
});

const SITE_DESCRIPTION =
  "Independent music criticism, album and live show reviews, daily song picks, and human-sequenced playlists by Melissa Shain. Music beyond the algorithm.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: {
    default: SITE_NAME,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  authors: [{ name: AUTHOR, url: `${SITE_ORIGIN}/about` }],
  creator: AUTHOR,
  publisher: SITE_NAME,
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_ORIGIN,
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [{ url: "/images/og-default.png", width: 1200, height: 630, alt: "No Shuffle - noshuffle.net" }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: ["/images/og-default.png"],
  },
  alternates: {
    types: {
      "application/rss+xml": `${SITE_ORIGIN}/rss.xml`,
    },
  },
};

export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  themeColor: "#f7f9f8",
  width: "device-width",
  initialScale: 1,
};

const SITE_JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Blog",
  name: SITE_NAME,
  url: `${SITE_ORIGIN}/`,
  description: SITE_DESCRIPTION,
  author: {
    "@type": "Person",
    name: AUTHOR,
    url: `${SITE_ORIGIN}/about`,
  },
}).replace(/</g, "\\u003c");

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [settings, banner] = await Promise.all([publishedSiteSettings(), publishedBanner()]);
  return (
    <html lang="en" className={`${display.variable} ${black.variable} ${mono.variable} ${serif.variable}`}>
      <head>
        <link rel="alternate" type="application/rss+xml" title={SITE_NAME} href="/rss.xml" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: SITE_JSON_LD }} />
      </head>
      <body>
        <a className="skip" href="#content">
          Skip to the songs
        </a>
        <div className="sheet">
          <div className="grain" aria-hidden="true" />
          <div className="sheet-inner">
            <Header slogan={settings.slogan} />
            {banner ? (
              <Link
                href={banner.href}
                style={{
                  display: "block",
                  background: "#0f5b3f",
                  color: "#f7f4ee",
                  textAlign: "center",
                  padding: "0.55rem 1rem",
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.78rem",
                  letterSpacing: "0.04em",
                  textDecoration: "none",
                  borderBottom: "1px solid rgba(0,0,0,0.2)",
                }}
              >
                <strong style={{ marginRight: "0.5rem", textTransform: "uppercase" }}>
                  {banner.label}
                </strong>
                <span>{banner.text}</span>
                <span style={{ marginLeft: "0.5rem" }} aria-hidden="true">→</span>
              </Link>
            ) : null}
            <main id="content">{children}</main>
            <Footer
              tagline={settings.footerTagline}
              signoff={settings.footerSignoff}
              followKicker={settings.followKicker}
              followHeading={settings.followHeading}
              followBlurb={settings.followBlurb}
            />
          </div>
        </div>
        <Script
          src="https://static.cloudflareinsights.com/beacon.min.js"
          type="module"
          data-cf-beacon='{"token": "cf2275df0811475cb631bac67ea2a866"}'
          strategy="afterInteractive"
        />
        <Script
          defer
          src="https://cloud.umami.is/script.js"
          data-website-id="a27411aa-411a-4d89-87b6-8e75699880cd"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
