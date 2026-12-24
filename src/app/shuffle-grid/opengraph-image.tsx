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
          alignItems: "center",
          justifyContent: "space-between",
          background: "#0f5b3f",
          color: "#f7f4ee",
          padding: "70px 80px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: "620px" }}>
          <div
            style={{
              fontSize: 22,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              opacity: 0.8,
              marginBottom: 18,
            }}
          >
            No Shuffle · Games
          </div>
          <div
            style={{
              fontSize: 82,
              fontWeight: 900,
              lineHeight: 0.98,
              letterSpacing: "-0.03em",
              marginBottom: 24,
            }}
          >
            SHUFFLE GRID
          </div>
          <div
            style={{
              fontSize: 28,
              lineHeight: 1.35,
              opacity: 0.9,
            }}
          >
            Nine squares, nine guesses. A weekly 3×3 music puzzle checked against iTunes metadata.
          </div>
        </div>

        {/* Mini 3x3 grid graphic */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 14,
            padding: 20,
            background: "#f7f4ee",
            borderRadius: 6,
          }}
        >
          {[0, 1, 2].map((row) => (
            <div key={row} style={{ display: "flex", gap: 14 }}>
              {[0, 1, 2].map((col) => {
                const filled = (row + col) % 2 === 0;
                return (
                  <div
                    key={col}
                    style={{
                      width: 92,
                      height: 92,
                      background: filled ? "#0f5b3f" : "#ffffff",
                      border: "3px solid #0f5b3f",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 42,
                      color: "#f7f4ee",
                    }}
                  >
                    {filled ? "✓" : ""}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size },
  );
}
