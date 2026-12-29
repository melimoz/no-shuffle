import Link from "next/link";

const MINI_GRID_PATTERN = [true, false, true, true, true, false, true, true, false];

const cardStyle = {
  display: "flex",
  alignItems: "center",
  gap: "0.7rem",
  padding: "0.65rem 0.7rem",
  background: "#ffffff",
  border: "1px solid var(--line)",
  color: "var(--ink)",
  textDecoration: "none",
} as const;

const iconBoxStyle = {
  flexShrink: 0,
  width: "40px",
  height: "40px",
  background: "var(--paper)",
  border: "1px solid var(--line)",
} as const;

const playPillStyle = {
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
} as const;

export function ShuffleGridSidebarCard() {
  return (
    <div style={{ display: "grid", gap: "0.55rem" }}>
      <p className="kicker" style={{ margin: 0 }}>
        Play No Shuffle
      </p>

      <Link href="/shuffle-grid" style={cardStyle}>
        <div
          aria-hidden="true"
          style={{
            ...iconBoxStyle,
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "2px",
            padding: "3px",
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

        <span style={playPillStyle}>Play →</span>
      </Link>

      <Link href="/timeline" style={cardStyle}>
        <div
          aria-hidden="true"
          style={{
            ...iconBoxStyle,
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "6px 5px",
          }}
        >
          <span
            style={{
              position: "absolute",
              left: "8.5px",
              top: "8px",
              bottom: "8px",
              width: "1.5px",
              background: "#061a12",
            }}
          />
          {[
            { dot: "#061a12", width: "16px", bar: "#061a12" },
            { dot: "#009963", width: "19px", bar: "#009963" },
            { dot: "#061a12", width: "12px", bar: "#061a12" },
          ].map((row, idx) => (
            <div
              key={idx}
              style={{
                position: "relative",
                display: "flex",
                alignItems: "center",
                gap: "3px",
              }}
            >
              <span
                style={{
                  display: "block",
                  width: "8px",
                  height: "8px",
                  borderRadius: "999px",
                  background: row.dot,
                  border: "1.5px solid var(--paper)",
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  display: "block",
                  height: "4px",
                  width: row.width,
                  background: row.bar,
                }}
              />
            </div>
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
            Timeline
          </strong>
          <span
            style={{
              fontFamily: "var(--mono)",
              fontSize: "0.64rem",
              letterSpacing: "0.04em",
              color: "var(--muted)",
            }}
          >
            Order songs by release year
          </span>
        </div>

        <span style={playPillStyle}>Play →</span>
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
