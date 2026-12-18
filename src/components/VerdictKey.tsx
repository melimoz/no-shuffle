import type { Verdict } from "@/lib/content";
import { VERDICT_CLASS } from "./Rating";

const TIERS: { verdict: Verdict; note: string }[] = [
  { verdict: "ON REPEAT", note: "Top for a song. I restart it before it’s over." },
  { verdict: "NO SKIPS", note: "The same tier, for a full album or EP." },
  { verdict: "CRANK IT", note: "I love it. Regular rotation." },
  { verdict: "WORTH A SPIN", note: "Solid. Glad I heard it." },
  { verdict: "BACKGROUND", note: "Pleasant enough. I won’t go looking for it." },
  { verdict: "SKIP IT", note: "Pass." },
];

export function VerdictKey() {
  return (
    <section className="verdict-key" aria-label="Verdict scale">
      <p className="kicker">The scale</p>
      <ol>
        {TIERS.map((tier) => (
          <li key={tier.verdict}>
            <p className={`verdict ${VERDICT_CLASS[tier.verdict]}`}>{tier.verdict}</p>
            <p>{tier.note}</p>
          </li>
        ))}
      </ol>
      <p className="verdict-key-note">
        A tag such as Grower or Headphones can sit beside any verdict. It is not a rank. A skip count only shows up on
        an album or EP.
      </p>
    </section>
  );
}
