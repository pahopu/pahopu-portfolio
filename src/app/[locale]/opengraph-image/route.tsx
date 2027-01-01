import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { getTranslations } from "next-intl/server";
import sharp from "sharp";
import { routing } from "@/i18n/routing";
import { OG_IMAGE_SIZE } from "@/lib/og-image";

// A route handler rather than the `opengraph-image` file convention, which allows only one static alt:
// the alt comes from the layout's metadata, per language. `next build` renders each picture once.
export const dynamic = "force-static";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

const file = (name: string) => readFile(path.join(process.cwd(), name));

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "seo" });
  const [painting, font] = await Promise.all([
    file("src/assets/hero-night/share.webp"),
    file("public/fonts/DVN-Fredoka-Bold.ttf"),
  ]);

  // Only the words: they stay on the sky, inside x 80..760, y 100..480 of the painting.
  const words = new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", padding: "100px 440px 0 80px", fontFamily: "Fredoka" }}>
        <div style={{ display: "flex", fontSize: 92, lineHeight: 1.05, color: "#E3EDF7", letterSpacing: -1 }}>
          {t("og_image_name")}
        </div>
        <div style={{ display: "flex", fontSize: 56, lineHeight: 1.2, color: "#F2C14E", marginTop: 12 }}>
          {t("og_image_role")}
        </div>
        <div style={{ display: "flex", height: 4, width: 96, background: "#5797CF", borderRadius: 2, marginTop: 24 }} />
        <div style={{ display: "flex", fontSize: 36, lineHeight: 1.3, color: "#E3EDF7", marginTop: 20 }}>
          {t("og_image_proof")}
        </div>
      </div>
    ),
    { ...OG_IMAGE_SIZE, fonts: [{ name: "Fredoka", data: font, weight: 700, style: "normal" }] }
  );

  // JPEG: brushwork as a PNG is over 1 MB, and chat apps skip heavy pictures. Full chroma keeps the letters sharp.
  const jpeg = await sharp(painting)
    .composite([{ input: Buffer.from(await words.arrayBuffer()) }])
    .jpeg({ quality: 88, chromaSubsampling: "4:4:4", mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": "image/jpeg" } });
}
