import Link from "next/link";

const SHUFFLE_GRID_COVER_URL = "/images/shuffle-cover.jpg"; // update with your uploaded image path or site-media URL

export function ShuffleGridSidebarCard({
  boardNumber = 1,
  boardTitle,
}: {
  boardNumber?: number;
  boardTitle?: string;
}) {
  return (
    <Link
      href="/shuffle-grid"
      style={{
        display: "block",
        textDecoration: "none",
        background: "#061a12",
        color: "#f6f4ef",
        border: "2px solid #009963",
        padding: "0.95rem",
        boxShadow: "4px 4px 0 rgba(15, 91, 63, 0.14)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.5rem",
          marginBottom: "0.65rem",
          fontFamily: "var(--font-mono)",
          fontSize: "0.64rem",
          fontWeight: 700,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
        }}
      >
        <span
          style={{
            background: "#009963",
            color: "#061a12",
            padding: "0.14rem 0.42rem",
          }}
        >
          Games · #{boardNumber}
        </span>
        <span style={{ color: "rgba(246, 244, 239, 0.72)" }}>Weekly</span>
      </div>

      <div
        style={{
          border: "1px solid rgba(0, 153, 99, 0.55)",
          background: "#f6f4ef",
          marginBottom: "0.75rem",
          overflow: "hidden",
        }}
      >
        <img
          src={SHUFFLE_GRID_COVER_URL}
          alt="Shuffle Grid 3x3 music trivia board"
          style={{
            display: "block",
            width: "100%",
            height: "auto",
          }}
        />
      </div>

      <div
        style={{
          fontSize: "1.3rem",
          fontWeight: 900,
          lineHeight: 0.95,
          letterSpacing: "-0.03em",
          textTransform: "uppercase",
          marginBottom: "0.35rem",
        }}
      >
        <span>SHUFFLE </span>
        <span style={{ color: "#009963" }}>GRID</span>
      </div>

      <p
        style={{
          margin: "0 0 0.75rem",
          fontFamily: "var(--font-mono)",
          fontSize: "0.7rem",
          lineHeight: 1.4,
          color: "rgba(246, 244, 239, 0.84)",
        }}
      >
        {boardTitle
          ? `${boardTitle}. Nine squares, nine guesses.`
          : "Nine squares, nine guesses. Verified against iTunes metadata."}
      </p>

      <div
        style={{
          display: "inline-block",
          background: "#009963",
          color: "#061a12",
          fontFamily: "var(--font-mono)",
          fontSize: "0.7rem",
          fontWeight: 800,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          padding: "0.38rem 0.7rem",
        }}
      >
        Play the Grid →
      </div>
    </Link>
  );
}
