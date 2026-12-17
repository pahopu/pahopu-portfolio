import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";

// Node runtime: the image has no request-time inputs, so `next build` renders it once to a static PNG.
// Static (not per-locale) alt: the file convention reads this export for og:image:alt, so it names
// the person in both spellings. The translated alt is set on twitter:image from the layout.
export const alt = "Pham Hoang Phuc (Phạm Hoàng Phúc), Front-End Developer — a paper boat under a crescent moon and stars";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// CONGB812 palette (see globals.css). Flat colours only; Satori has no CSS variables.
const C = {
  deep: "#071B33",
  navy: "#0E3458",
  navySoft: "#25527B",
  blue: "#5797CF",
  paper: "#E3EDF7",
  shade: "#BFCDE0",
  fold: "#8CA6C6",
  sunflower: "#F2C14E",
};

// Deterministic stardust so the render is reproducible. x/y are percentages of the canvas; the
// left text column is kept sparse and dim so the copy stays high-contrast.
const dust = (() => {
  let seed = 812;
  const next = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
  return Array.from({ length: 70 }, () => {
    const x = next() * 100;
    const y = next() * 100;
    const r = 1 + next() * 2.2;
    const textZone = x < 66 && y > 14 && y < 88;
    return { x, y, r, o: (textZone ? 0.18 : 0.35) + next() * (textZone ? 0.2 : 0.5) };
  });
})();

const sparkle = (cx: number, cy: number, r: number) =>
  `M${cx} ${cy - r} L${cx + r * 0.28} ${cy - r * 0.28} L${cx + r} ${cy} L${cx + r * 0.28} ${cy + r * 0.28} L${cx} ${cy + r} L${cx - r * 0.28} ${cy + r * 0.28} L${cx - r} ${cy} L${cx - r * 0.28} ${cy - r * 0.28} Z`;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function Image({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "seo" });
  const font = await readFile(path.join(process.cwd(), "public/fonts/DVN-Fredoka-Bold.ttf"));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: `linear-gradient(160deg, ${C.deep} 0%, ${C.navy} 55%, ${C.navySoft} 100%)`,
          fontFamily: "Fredoka",
        }}
      >
        {/* Moonlit glow behind the boat */}
        <div
          style={{
            position: "absolute",
            left: 700,
            top: 120,
            width: 520,
            height: 520,
            borderRadius: 260,
            background: "radial-gradient(circle, rgba(87,151,207,0.38) 0%, rgba(87,151,207,0) 68%)",
            display: "flex",
          }}
        />

        {/* Stardust */}
        {dust.map((d, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${d.x}%`,
              top: `${d.y}%`,
              width: d.r * 2,
              height: d.r * 2,
              borderRadius: d.r,
              background: i % 9 === 0 ? C.sunflower : C.paper,
              opacity: d.o,
              display: "flex",
            }}
          />
        ))}

        {/* Crescent moon + a few four-point sparkles */}
        <svg width="1200" height="630" viewBox="0 0 1200 630" style={{ position: "absolute", left: 0, top: 0 }}>
          <path d="M1062 84 A56 56 0 1 0 1114 142 A46 46 0 1 1 1062 84 Z" fill={C.sunflower} />
          <path d={sparkle(930, 110, 13)} fill={C.paper} opacity="0.85" />
          <path d={sparkle(1136, 268, 9)} fill={C.sunflower} opacity="0.8" />
          <path d={sparkle(742, 196, 8)} fill={C.paper} opacity="0.6" />
        </svg>

        {/* Paper boat (same drawing as the site's PaperBoat) with a soft waterline */}
        <svg
          width="400"
          height="280"
          viewBox="0 0 200 140"
          style={{ position: "absolute", left: 760, top: 290 }}
        >
          <ellipse cx="100" cy="126" rx="86" ry="6" fill={C.blue} opacity="0.4" />
          <ellipse cx="100" cy="134" rx="52" ry="3" fill={C.blue} opacity="0.25" />
          <path d="M100 10 L46 82 L100 82 Z" fill={C.paper} />
          <path d="M100 10 L154 82 L100 82 Z" fill={C.shade} />
          <path d="M14 84 L100 84 L100 116 L52 116 Z" fill={C.paper} />
          <path d="M100 84 L186 84 L148 116 L100 116 Z" fill={C.shade} />
          <path
            d="M100 10 L46 82 L100 82 L154 82 Z M100 10 L100 116 M14 84 L186 84 L148 116 L52 116 Z"
            fill="none"
            stroke={C.fold}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M76 56 L78.2 61.6 L84 62.2 L79.7 66 L81 71.8 L76 68.8 L71 71.8 L72.3 66 L68 62.2 L73.8 61.6 Z"
            fill={C.sunflower}
            stroke={C.sunflower}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>

        {/* Copy: stays inside x 80..740, y 150..480 */}
        <div
          style={{
            position: "absolute",
            left: 80,
            top: 150,
            width: 680,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div style={{ display: "flex", fontSize: 92, lineHeight: 1.05, color: C.paper, letterSpacing: -1 }}>
            {t("og_image_name")}
          </div>
          <div style={{ display: "flex", fontSize: 50, lineHeight: 1.2, color: C.sunflower, marginTop: 14 }}>
            {t("og_image_role")}
          </div>
          <div style={{ display: "flex", height: 4, width: 96, background: C.blue, borderRadius: 2, marginTop: 34 }} />
          <div style={{ display: "flex", fontSize: 30, lineHeight: 1.3, color: C.shade, marginTop: 30 }}>
            {t("og_image_proof")}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Fredoka", data: font, weight: 700, style: "normal" }] }
  );
}
