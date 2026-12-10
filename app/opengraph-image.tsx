import { ImageResponse } from "next/og";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "OneBrain — Unified memory for all the AI tools you use.";
export default function OG() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", background: "#f6f2e9", color: "#1c1a17", display: "flex", flexDirection: "column", justifyContent: "center", padding: 96 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 40, fontWeight: 700 }}>
        <div style={{ width: 56, height: 56, borderRadius: 14, background: "#1c1a17", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 18, height: 18, borderRadius: 999, background: "#f6f2e9" }} />
        </div>
        OneBrain
      </div>
      <div style={{ fontSize: 76, marginTop: 40, lineHeight: 1.05, letterSpacing: -2 }}>Unified memory for all the AI tools you use.</div>
      <div style={{ fontSize: 30, marginTop: 36, color: "#7a7366" }}>ChatGPT · Claude · Gemini read one notebook. You only pick when they disagree.</div>
    </div>,
    size,
  );
}
