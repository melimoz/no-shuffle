import Link from "next/link";
import { lyricCredit, type Lyric } from "@/lib/lyric-types";

export function LyricStrip({
  entry,
  preview = false,
}: {
  entry: Lyric | null;
  preview?: boolean;
}) {
  const listen = entry?.listenUrl || "";

  return (
    <section className={preview ? "lyric-band is-preview" : "lyric-band"} aria-label="Lyric of the day">
      <p className="lyric-kicker">Lyric of the day</p>
      {entry ? (
        <>
          <p className="lyric-quote">{entry.lyric}</p>
          <div className="lyric-foot">
            <p className="lyric-credit">{lyricCredit(entry)}</p>
            {listen ? (
              <p className="lyric-listen">
                <a href={listen} target="_blank" rel="noopener noreferrer">
                  Listen ↗
                </a>
              </p>
            ) : null}
          </div>
        </>
      ) : (
        <p className="lyric-empty">
          Add your first favorite line in{" "}
          {preview ? (
            <span>/studio</span>
          ) : (
            <Link href="/studio">/studio</Link>
          )}{" "}
          to start the daily rotation.
        </p>
      )}
    </section>
  );
}
