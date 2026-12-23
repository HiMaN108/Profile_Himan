import { ImageResponse } from "next/og";

export const alt = "Himanshu Maurya — Software Developer. Top 500 Finalist, India Runs on Voice.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Link preview card, in the Classic Comic colors. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#ffd23f", padding: 48 }}>
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            background: "#fff8e7",
            color: "#141414",
            border: "8px solid #141414",
            borderRadius: 32,
            boxShadow: "16px 16px 0 #141414",
            padding: 64,
          }}
        >
          <div style={{ display: "flex", fontSize: 96, fontWeight: 700, letterSpacing: -3 }}>Himanshu Maurya</div>
          <div style={{ display: "flex", fontSize: 42, marginTop: 12 }}>Software developer who builds in any stack</div>
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              marginTop: 48,
              padding: "14px 28px",
              fontSize: 32,
              background: "#caffbf",
              border: "5px solid #141414",
              borderRadius: 16,
            }}
          >
            Top 500 Finalist · India Runs on Voice 2026
          </div>
        </div>
      </div>
    ),
    size,
  );
}
