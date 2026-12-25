import Link from "next/link";

const MINI_GRID_PATTERN = [true, false, true, true, true, false, true, true, false];

export function ShuffleGridSidebarCard() {
  return (
    <div style={{ display: "grid", gap: "0.55rem" }}>
      <p className="kicker" style={{ margin: 0 }}>
        Play No Shuffle
      </p>

      <Link
        href="/shuffle-grid"
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.7rem",
          padding: "0.65rem 0.7rem",
          background: "#ffffff",
          border: "1px solid var(--line)",
          color: "var(--ink)",
          textDecoration: "none",
        }}
      >
        <div
          aria-hidden="true"
          style={{
            flexShrink: 0,
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "2px",
            width: "40px",
            height: "40px",
            padding: "3px",
            background: "var(--paper)",
            border: "1px solid var(--line)",
          }}
        >
          {MINI_GRID_PATTERN.map((filled, idx) => (
            <span
              key={idx}
              style={{
                display: "block",
                background: filled ? "#009963" : "rgba(6, 26, 18, 0.14)",
              }}
            />
          ))}
        </div>

        <div style={{ display: "grid", gap: "0.14rem", minWidth: 0, flex: 1 }}>
          <strong
            style={{
              fontFamily: "var(--black)",
              fontSize: "0.96rem",
              lineHeight: 1.15,
              color: "var(--ink)",
            }}
          >
            Shuffle Grid
          </strong>
          <span
            style={{
              fontFamily: "var(--mono)",
              fontSize: "0.64rem",
              letterSpacing: "0.04em",
              color: "var(--muted)",
            }}
          >
            Weekly 3x3 · 9 guesses
          </span>
        </div>

        <span
          style={{
            flexShrink: 0,
            padding: "0.28rem 0.5rem",
            background: "#061a12",
            color: "#f6f4ef",
            fontFamily: "var(--mono)",
            fontSize: "0.64rem",
            fontWeight: 700,
            letterSpacing: "0.07em",
            textTransform: "uppercase",
            whiteSpace: "nowrap",
          }}
        >
          Play →
        </span>
      </Link>

      <Link
        href="/games"
        style={{
          fontFamily: "var(--mono)",
          fontSize: "0.66rem",
          letterSpacing: "0.06em",
          textTransform: "uppercase",
          color: "var(--moss-deep)",
          textDecoration: "none",
        }}
      >
        All games →
      </Link>
    </div>
  );
}
