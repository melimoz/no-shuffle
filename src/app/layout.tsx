import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Anton, IBM_Plex_Mono, Instrument_Sans, Newsreader } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { publishedSiteSettings } from "@/lib/published";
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

export const metadata: Metadata = {
  title: {
    default: "No Shuffle",
    template: "%s · No Shuffle",
  },
  description:
    "No Shuffle. Melissa Shain’s 2026 revival of The Shizz w/ MMbizz. Songs she actually replays, the videos, plus the 2009–2011 archive.",
};

export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  themeColor: "#f7f9f8",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const settings = await publishedSiteSettings();
  return (
    <html lang="en" className={`${display.variable} ${black.variable} ${mono.variable} ${serif.variable}`}>
      <head>
        <link rel="alternate" type="application/rss+xml" title="No Shuffle" href="/rss.xml" />
      </head>
      <body>
        <a className="skip" href="#content">
          Skip to the songs
        </a>
        <div className="sheet">
          <div className="grain" aria-hidden="true" />
          <div className="sheet-inner">
            <Header slogan={settings.slogan} />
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
      </body>
    </html>
  );
}
