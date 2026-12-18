import { VERDICTS, VERDICT_NOTES } from "@/lib/verdicts";
import { VERDICT_CLASS } from "./Rating";
import { RichText } from "./RichText";

export function VerdictKey({ kicker, note }: { kicker: string; note: string }) {
  return (
    <section className="verdict-key" aria-label="Verdict scale">
      <p className="kicker">{kicker}</p>
      <ol>
        {VERDICTS.map((verdict) => (
          <li key={verdict}>
            <p className={`verdict ${VERDICT_CLASS[verdict]}`}>{verdict}</p>
            <p>{VERDICT_NOTES[verdict]}</p>
          </li>
        ))}
      </ol>
      <p className="verdict-key-note">
        <RichText text={note} />
      </p>
    </section>
  );
}
