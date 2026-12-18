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
        A tag such as Crank It or Headphones can sit beside any verdict. It is not a rank. On a full album or EP, the
        line under the stamp is the keeper count, like 7 of 11 keepers.
      </p>
    </section>
  );
}
