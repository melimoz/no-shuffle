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
          background: "#061a12",
          padding: "28px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            background: "#f6f4ef",
            border: "3px solid #009963",
            padding: "56px 64px",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          {/* Left copy block */}
          <div style={{ display: "flex", flexDirection: "column", maxWidth: "580px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "20px",
                fontFamily: "monospace",
                fontSize: "20px",
                fontWeight: 700,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "#061a12",
              }}
            >
              <span
                style={{
                  background: "#009963",
                  color: "#f6f4ef",
                  padding: "4px 10px",
                }}
              >
                GAMES
              </span>
              <span>NOSHUFFLE.NET</span>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                fontSize: "96px",
                fontWeight: 900,
                lineHeight: 0.9,
                letterSpacing: "-0.04em",
                color: "#061a12",
                marginBottom: "24px",
              }}
            >
              <span>SHUFFLE</span>
              <span style={{ color: "#009963" }}>GRID</span>
            </div>

            <div
              style={{
                fontFamily: "monospace",
                fontSize: "22px",
                lineHeight: 1.4,
                color: "#1a2a23",
              }}
            >
              Nine squares, nine guesses. A weekly 3×3 music puzzle checked against iTunes metadata.
            </div>
          </div>

          {/* Right crisp 3x3 board */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              background: "#061a12",
              padding: "16px",
              gap: "10px",
              border: "2px solid #061a12",
            }}
          >
            {[
              [true, false, true],
              [false, true, true],
              [true, true, false],
            ].map((row, r) => (
              <div key={r} style={{ display: "flex", gap: "10px" }}>
                {row.map((filled, c) => (
                  <div
                    key={c}
                    style={{
                      width: "96px",
                      height: "96px",
                      background: filled ? "#009963" : "#f6f4ef",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "40px",
                      fontWeight: 900,
                      color: "#061a12",
                    }}
                  >
                    {filled ? "✓" : "+"}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
