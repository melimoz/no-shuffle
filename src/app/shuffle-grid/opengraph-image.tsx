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
          background: "#061a12",
          color: "#f6f4ef",
          padding: "48px 64px",
          justifyContent: "space-between",
          fontFamily: "sans-serif",
          borderTop: "10px solid #009963",
        }}
      >
        {/* Top bar */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid rgba(0, 153, 99, 0.4)",
            paddingBottom: "18px",
            fontFamily: "monospace",
            fontSize: "20px",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          <span style={{ color: "#009963", fontWeight: 700 }}>NO SHUFFLE · GAMES</span>
          <span style={{ opacity: 0.75 }}>NOSHUFFLE.NET/SHUFFLE-GRID</span>
        </div>

        {/* Center */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flex: 1,
            padding: "24px 0",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", maxWidth: "600px" }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                fontSize: "106px",
                fontWeight: 900,
                lineHeight: 0.88,
                letterSpacing: "-0.04em",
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
                opacity: 0.85,
              }}
            >
              Nine squares. Nine guesses. Match every row and column clue.
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "8px",
            }}
          >
            {[0, 1, 2].map((r) => (
              <div key={r} style={{ display: "flex", gap: "8px" }}>
                {[0, 1, 2].map((c) => {
                  const hit = (r === 0 && c < 2) || (r === 1 && c !== 0) || (r === 2 && c === 0);
                  return (
                    <div
                      key={c}
                      style={{
                        width: "100px",
                        height: "100px",
                        border: "2px solid #009963",
                        background: hit ? "#009963" : "transparent",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "38px",
                        fontWeight: 900,
                        color: "#061a12",
                      }}
                    >
                      {hit ? "✓" : ""}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom strip */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontFamily: "monospace",
            fontSize: "18px",
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            opacity: 0.7,
            borderTop: "1px solid rgba(0, 153, 99, 0.4)",
            paddingTop: "16px",
          }}
        >
          <span>BY MELISSA SHAIN</span>
          <span>NEW BOARD WEEKLY</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
