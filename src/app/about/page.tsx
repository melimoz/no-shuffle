import type { Metadata } from "next";
import Link from "next/link";
import { BANDS } from "@/lib/content";

export const metadata: Metadata = {
  title: "About / Liner's Notes",
  description: "Melissa on Words and Guitar, the 2026 revival of The Shizz w/ MMbizz.",
};

export default function AboutPage() {
  return (
    <div className="page">
      <p className="kicker">Liner’s notes</p>
      <h1 className="page-title">About the revival</h1>
      <div className="about-grid">
        <div className="prose">
          <p>
            Melissa here. From 2009 to 2013 I kept a music blog called The Shizz w/ MMbizz. It covered indie, alt, and
            classic rock in a voice that was sharp, funny, and allergic to pretension. Song of the Day. Album and track
            reviews. Year-end lists. Liner notes. Polls. The point was to talk like a person who had just heard
            something and needed someone else to hear it too.
          </p>
          <p>
            Words and Guitar is the 2026 version of that habit, named for the Sleater-Kinney song because the job
            really is that plain. Words, and guitar. I like web design, so the zine is allowed to look like it was
            pasted up after midnight, but the writing still has to say whether the song is any good.
          </p>
          <blockquote className="pull">If it moves you, it counts. If it only photographs well, it doesn’t.</blockquote>
          <p>
            There’s no custom domain yet. That’s fine. A blog can live in a browser before it lives on a vanity URL.
            Start with <Link href="/song-of-the-day">today’s song</Link>, read the{" "}
            <Link href="/reviews/dig-me-out">Dig Me Out piece</Link>, or go argue in the{" "}
            <Link href="/polls">polls</Link>. The longer “why I’m back” note is also a post, filed under{" "}
            <Link href="/reviews/liners-for-the-revival">Liner’s Notes</Link>.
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
    </div>
  );
}
