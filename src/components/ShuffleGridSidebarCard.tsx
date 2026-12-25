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
        display: "flex",
        alignItems: "center",
        gap: "0.7rem",
        textDecoration: "none",
        background: "#061a12",
        color: "#f6f4ef",
        border: "2px solid #009963",
        padding: "0.6rem 0.7rem",
        boxShadow: "3px 3px 0 rgba(15, 91, 63, 0.14)",
      }}
    >
      <div
        style={{
          flexShrink: 0,
          width: "64px",
          height: "64px",
          border: "1px solid rgba(0, 153, 99, 0.6)",
          background: "#f6f4ef",
          overflow: "hidden",
        }}
      >
        <img
          src={SHUFFLE_GRID_COVER_URL}
          alt="Shuffle Grid 3x3 music trivia board"
          style={{
            display: "block",
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </div>

      <div style={{ minWidth: 0, flex: 1 }}>
        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "0.58rem",
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "#009963",
            marginBottom: "0.18rem",
          }}
        >
          Games · #{boardNumber} · Weekly
        </div>

        <div
          style={{
            fontSize: "1rem",
            fontWeight: 900,
            lineHeight: 0.98,
            letterSpacing: "-0.02em",
            textTransform: "uppercase",
            marginBottom: "0.22rem",
          }}
        >
          <span>SHUFFLE </span>
          <span style={{ color: "#009963" }}>GRID</span>
        </div>

        <div
          style={{
            fontFamily: "var(--font-mono)",
            fontSize: "0.62rem",
            lineHeight: 1.25,
            color: "rgba(246, 244, 239, 0.82)",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            marginBottom: "0.3rem",
          }}
        >
          {boardTitle || "9 squares, 9 guesses"}
        </div>

        <span
          style={{
            display: "inline-block",
            background: "#009963",
            color: "#061a12",
            fontFamily: "var(--font-mono)",
            fontSize: "0.6rem",
            fontWeight: 800,
            letterSpacing: "0.07em",
            textTransform: "uppercase",
            padding: "0.2rem 0.45rem",
          }}
        >
          Play →
        </span>
      </div>
    </Link>
  );
}
