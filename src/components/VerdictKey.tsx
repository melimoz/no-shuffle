import { VERDICTS, VERDICT_NOTES } from "@/lib/verdicts";
import { VERDICT_CLASS } from "./Rating";

export function VerdictKey() {
  return (
    <section className="verdict-key" aria-label="Verdict scale">
      <p className="kicker">The scale</p>
      <ol>
        {VERDICTS.map((verdict) => (
          <li key={verdict}>
            <p className={`verdict ${VERDICT_CLASS[verdict]}`}>{verdict}</p>
            <p>{VERDICT_NOTES[verdict]}</p>
          </li>
        ))}
      </ol>
      <p className="verdict-key-note">
        A tag such as Crank It or Headphones can sit beside any verdict. It is not a rank. A skip count only shows up on
        an album or EP.
      </p>
    </section>
  );
}
