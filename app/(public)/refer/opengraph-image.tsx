import { ImageResponse } from "next/og";

/*
 * The preview card WhatsApp shows when someone pastes homeup.sg/refer.
 * Built from the page's own colours and H1, at build time.
 */

/* Edge runtime: the Node version of the image renderer crashes on Windows dev machines. */
export const runtime = "edge";

export const alt = "Share the lobang: your friend keeps thousands when they upgrade. HomeUP";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Fetches a Google Font as TTF (the image renderer cannot read woff2). */
async function loadFont(family: string, weight: number): Promise<ArrayBuffer | null> {
  try {
    const cssUrl = `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:wght@${weight}`;
    const css = await (await fetch(cssUrl)).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    if (!url) return null;
    return await (await fetch(url)).arrayBuffer();
  } catch {
    return null;
  }
}

export default async function Image() {
  const [extraBold, bold] = await Promise.all([
    loadFont("Plus Jakarta Sans", 800),
    loadFont("Plus Jakarta Sans", 700),
  ]);

  const fonts = [
    ...(extraBold ? [{ name: "Jakarta", data: extraBold, weight: 800 as const }] : []),
    ...(bold ? [{ name: "Jakarta", data: bold, weight: 700 as const }] : []),
  ];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#FBFBF8",
          color: "#1E2126",
          padding: "64px 72px",
          fontFamily: "Jakarta",
          borderBottom: "24px solid #12803A",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", fontSize: 44, fontWeight: 800, letterSpacing: "-0.02em" }}>
            Home<span style={{ color: "#12803A" }}>UP</span>
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 26,
              fontWeight: 700,
              color: "#12803A",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            A lobang worth sharing
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 76,
            fontWeight: 800,
            lineHeight: 1.06,
            letterSpacing: "-0.02em",
          }}
        >
          <span>SHARE THE LOBANG →</span>
          <span style={{ color: "#12803A" }}>Your Friend Keeps Thousands When They Upgrade</span>
        </div>

        <div style={{ display: "flex", fontSize: 28, fontWeight: 700, color: "#4A5057" }}>
          Free 30-minute Save &amp; Upgrade Check · No pressure
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
