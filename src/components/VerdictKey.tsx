import {
  LIVE_VERDICTS,
  RECORD_VERDICTS,
  VERDICT_NOTES,
  type Verdict,
} from "@/lib/verdicts";
import { VERDICT_CLASS } from "./Rating";
import { RichText } from "./RichText";

function ScaleList({
  verdicts,
  activeVerdict,
}: {
  verdicts: readonly Verdict[];
  activeVerdict?: Verdict | null;
}) {
  return (
    <ol>
      {verdicts.map((verdict) => {
        const isActive = activeVerdict === verdict;
        const isDimmed = Boolean(activeVerdict && !isActive);
        return (
          <li
            key={verdict}
            aria-current={isActive ? "true" : undefined}
            style={
              isDimmed
                ? { opacity: 0.35, filter: "grayscale(100%)" }
                : isActive
                  ? {
                      fontWeight: 600,
                      background: "rgba(0, 0, 0, 0.04)",
                      borderLeft: "3px solid currentColor",
                      padding: "0.4rem 0.65rem",
                      marginLeft: "-0.8rem",
                      borderRadius: "2px",
                    }
                  : undefined
            }
          >
            <p className={`verdict ${VERDICT_CLASS[verdict]}`}>{verdict}</p>
            <p>
              {VERDICT_NOTES[verdict]}
              {isActive ? (
                <span
                  style={{
                    marginLeft: "0.55rem",
                    fontSize: "0.78em",
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                    opacity: 0.7,
                  }}
                >
                  ← This review
                </span>
              ) : null}
            </p>
          </li>
        );
      })}
    </ol>
  );
}

export function VerdictKey({
  kicker = "THE SCALE",
  note,
  category,
  activeVerdict,
}: {
  kicker?: string;
  note?: string;
  category?: "review" | "live";
  activeVerdict?: Verdict | null;
}) {
  if (category === "live") {
    return (
      <section className="verdict-key" aria-label="Live show verdict scale">
        <p className="kicker">{kicker}</p>
        <ScaleList verdicts={LIVE_VERDICTS} activeVerdict={activeVerdict} />
        {note ? (
          <p className="verdict-key-note">
            <RichText text={note} />
          </p>
        ) : null}
      </section>
    );
  }

  if (category === "review") {
    return (
      <section className="verdict-key" aria-label="Recorded music verdict scale">
        <p className="kicker">{kicker}</p>
        <ScaleList verdicts={RECORD_VERDICTS} activeVerdict={activeVerdict} />
        {note ? (
          <p className="verdict-key-note">
            <RichText text={note} />
          </p>
        ) : null}
      </section>
    );
  }

  return (
    <section className="verdict-key" aria-label="Verdict scales">
      <p className="kicker">{kicker}</p>
      <p className="kicker" style={{ marginTop: "1rem", opacity: 0.75 }}>
        Recorded music
      </p>
      <ScaleList verdicts={RECORD_VERDICTS} />
      <p className="kicker" style={{ marginTop: "1.5rem", opacity: 0.75 }}>
        Live shows
      </p>
      <ScaleList verdicts={LIVE_VERDICTS} />
      {note ? (
        <p className="verdict-key-note">
          <RichText text={note} />
        </p>
      ) : null}
    </section>
  );
}
