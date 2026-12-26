import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { shape } from "@/components/brand/Logo";

export const cardSize = { width: 1200, height: 630 };

/** The picture people see when a page is shared: its name on ivory, with the moon rising at the side. */
export async function card(title: string, text: string) {
  const font = await readFile(join(process.cwd(), "app/fonts/schibsted-grotesk-500.ttf"));
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "72px 80px", background: "#f6f2e6", color: "#0a0a0a", fontFamily: "Schibsted" }}>
      <svg viewBox="0 0 32 32" width="560" height="560" style={{ position: "absolute", right: -150, top: 150 }}><path d={shape} fill="#0a0a0a" /></svg>
      <div style={{ display: "flex", alignItems: "center", fontSize: 40, letterSpacing: "-0.03em" }}>
        <svg viewBox="0 0 32 32" width="30" height="30" style={{ marginTop: 8 }}><path d={shape} fill="#0a0a0a" /></svg>
        rescent
      </div>
      <div style={{ display: "flex", flexDirection: "column", width: 760 }}>
        <div style={{ fontSize: title.length > 16 ? 92 : 116, lineHeight: 1, letterSpacing: "-0.05em" }}>{title}</div>
        <div style={{ marginTop: 32, width: 640, textWrap: "balance", fontSize: 36, lineHeight: 1.35, color: "#56534b" }}>{text}</div>
      </div>
    </div>,
    { ...cardSize, fonts: [{ name: "Schibsted", data: font, weight: 500 }] }
  );
}
