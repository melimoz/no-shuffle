import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Shuffle Grid on No Shuffle";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          background: "#f6f4ef",
          color: "#061a12",
          fontFamily: "sans-serif",
          border: "12px solid #061a12",
        }}
      >
        {/* Dark header bar matching masthead */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            background: "#061a12",
            color: "#f6f4ef",
            padding: "20px 48px",
            fontSize: "30px",
            fontWeight: 900,
            letterSpacing: "-0.02em",
          }}
        >
          <div style={{ display: "flex", gap: "8px" }}>
            <span>NO</span>
            <span style={{ color: "#009963" }}>SHUFFLE</span>
          </div>
          <span
            style={{
              fontFamily: "monospace",
              fontSize: "18px",
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: "#009963",
            }}
          >
            GAMES · WEEKLY
          </span>
        </div>

        {/* Body */}
        <div
          style={{
            display: "flex",
            flex: 1,
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            textAlign: "center",
            padding: "40px 80px",
          }}
        >
          <div
            style={{
              fontFamily: "monospace",
              fontSize: "20px",
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "#009963",
              border: "2px solid #009963",
              padding: "6px 16px",
              marginBottom: "24px",
            }}
          >
            3×3 MUSIC PUZZLE
          </div>
          <div
            style={{
              fontSize: "112px",
              fontWeight: 900,
              lineHeight: 0.9,
              letterSpacing: "-0.04em",
              marginBottom: "22px",
            }}
          >
            SHUFFLE GRID
          </div>
          <div
            style={{
              fontFamily: "monospace",
              fontSize: "24px",
              color: "#22332c",
              maxWidth: "740px",
              lineHeight: 1.4,
            }}
          >
            Nine squares, nine guesses. Match every row and column clue against real iTunes metadata.
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
