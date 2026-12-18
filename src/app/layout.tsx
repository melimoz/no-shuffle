import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Anton, Archivo_Black, IBM_Plex_Mono, Newsreader } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import "./globals.css";

const display = Anton({ subsets: ["latin"], weight: "400", variable: "--font-display" });
const black = Archivo_Black({ subsets: ["latin"], weight: "400", variable: "--font-black" });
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
    default: "Words and Guitar",
    template: "%s · Words and Guitar",
  },
  description:
    "Melissa’s 2026 revival of The Shizz w/ MMbizz. Song of the Day, reviews, listicles, playlists, and polls. Sharp, funny, zero pretension.",
};

export const viewport: Viewport = {
  themeColor: "#efe6d2",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${black.variable} ${mono.variable} ${serif.variable}`}>
      <body>
        <a className="skip" href="#content">
          Skip to the songs
        </a>
        <div className="marquee" aria-hidden="true">
          <div className="marquee-track">
            <span>
              Words and Guitar ✦ Est. 2009 as The Shizz w/ MMbizz ✦ Revived 2026 ✦ Best of 2026 ✦ Song of the Day ✦ No pretension ✦ On repeat ✦{" "}
            </span>
            <span>
              Words and Guitar ✦ Est. 2009 as The Shizz w/ MMbizz ✦ Revived 2026 ✦ Best of 2026 ✦ Song of the Day ✦ No pretension ✦ On repeat ✦{" "}
            </span>
          </div>
        </div>
        <div className="sheet">
          <div className="grain" aria-hidden="true" />
          <div className="sheet-inner">
            <Header />
            <main id="content">{children}</main>
            <Footer />
          </div>
        </div>
      </body>
    </html>
  );
}
