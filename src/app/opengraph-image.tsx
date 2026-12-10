import { ImageResponse } from "next/og";
import { hero } from "@/content/site";
import { MARK_PATHS, MARK_VIEWBOX } from "@/components/ui";

// Imagem de compartilhamento (LinkedIn, WhatsApp, X…), gerada no build.
export const dynamic = "force-static";
export const alt = "FG Consultoria — Strategy that creates value.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          color: "#fff",
          background:
            "radial-gradient(ellipse at 75% 25%, #1f4488 0%, #0d2248 45%, #091a38 80%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <svg width="92" height="64" viewBox={MARK_VIEWBOX} fill="#fff">
            {MARK_PATHS.map((d) => (
              <path key={d} d={d} />
            ))}
          </svg>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 36, fontWeight: 600, letterSpacing: 1 }}>FG Consultoria</span>
            <span style={{ marginTop: 6, fontSize: 15, letterSpacing: 4, color: "rgba(255,199,163,0.75)" }}>
              FONTENELLE &amp; GIANNETTI
            </span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 22, letterSpacing: 6, color: "rgba(255,255,255,0.6)", textTransform: "uppercase" }}>
            {hero.eyebrow}
          </span>
          <span style={{ marginTop: 24, fontSize: 104, lineHeight: 0.95, fontWeight: 300, textTransform: "uppercase" }}>
            {hero.lineThin}
          </span>
          <span style={{ fontSize: 104, lineHeight: 0.95, fontWeight: 700, textTransform: "uppercase" }}>
            {hero.lineBold.replace(/\.$/, "")}
            <span style={{ color: "#ff5e00" }}>.</span>
          </span>
        </div>
        <span style={{ fontSize: 20, letterSpacing: 4, color: "rgba(255,255,255,0.5)" }}>
          STRATEGY · PERFORMANCE · M&amp;A — FGCONSULTORIA.COM
        </span>
      </div>
    ),
    size,
  );
}
