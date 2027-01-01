import { expect, test } from "@playwright/test";
import sharp from "sharp";
import { savedTheme } from "./theme-choice";

const LOCALES = ["en", "vi"] as const;

test.describe("social preview image and favicon wiring", () => {
  // `next build` only compiles the image route, it doesn't execute it. A Satori render that
  // fails (e.g. `width: "fit-content"`) still builds cleanly but serves an empty image in
  // production, so fetch it for real and check what it holds. Chat apps skip a heavy picture.
  for (const locale of LOCALES) {
    test(`/${locale}/opengraph-image is a real 1200x630 JPEG a chat app will load`, async ({ request }) => {
      const res = await request.get(`/${locale}/opengraph-image`);
      expect(res.status()).toBe(200);
      expect(res.headers()["content-type"]).toBe("image/jpeg");
      const body = await res.body();
      expect(body.length).toBeGreaterThan(50_000);
      expect(body.length).toBeLessThan(600_000);
      const { format, width, height } = await sharp(body).metadata();
      expect({ format, width, height }).toEqual({ format: "jpeg", width: 1200, height: 630 });
    });

    test(`/${locale} advertises og:image and twitter:image with size and alt`, async ({ page }) => {
      await page.goto(`/${locale}`);
      const meta = (attr: "property" | "name", key: string) =>
        page.locator(`head meta[${attr}="${key}"]`).first().getAttribute("content");

      expect(await meta("property", "og:image")).toContain(`/${locale}/opengraph-image`);
      expect(await meta("property", "og:image:width")).toBe("1200");
      expect(await meta("property", "og:image:height")).toBe("630");
      expect(await meta("property", "og:image:alt")).toBeTruthy();

      expect(await meta("name", "twitter:card")).toBe("summary_large_image");
      await expect(page.locator('head meta[name="twitter:creator"]')).toHaveCount(0);
      expect(await meta("name", "twitter:image")).toContain(`/${locale}/opengraph-image`);
      expect(await meta("name", "twitter:image:width")).toBe("1200");
      expect(await meta("name", "twitter:image:height")).toBe("630");
      expect(await meta("name", "twitter:image:alt")).toBeTruthy();
    });
  }

  test("the Vietnamese og:image alt is Vietnamese", async ({ page }) => {
    for (const path of ["/vi", "/vi/writing"]) {
      await page.goto(path);
      const alt = await page.locator('head meta[property="og:image:alt"]').getAttribute("content");
      expect(alt, path).toContain("lập trình viên");
    }
  });

  test("the Vietnamese twitter alt uses the diacritic name", async ({ page }) => {
    await page.goto("/vi");
    const alt = await page.locator('head meta[name="twitter:image:alt"]').getAttribute("content");
    expect(alt).toContain("Phạm Hoàng Phúc");
  });

  test("favicon, apple-touch-icon and manifest are linked and served", async ({ page, request }) => {
    await page.goto("/en");
    await expect(page.locator('head link[rel="manifest"]')).toHaveAttribute("href", "/manifest.webmanifest");
    await expect(page.locator('head link[rel="apple-touch-icon"]')).toHaveAttribute("href", "/apple-touch-icon.png");

    for (const [path, type] of [
      ["/favicon.svg", "image/svg+xml"],
      ["/favicon.ico", "image/x-icon"],
      ["/apple-touch-icon.png", "image/png"],
      ["/icon-192.png", "image/png"],
      ["/icon-512.png", "image/png"],
    ] as const) {
      const res = await request.get(path);
      expect(res.status(), path).toBe(200);
      expect(res.headers()["content-type"], path).toContain(type);
    }

    const manifest = await (await request.get("/manifest.webmanifest")).json();
    const sizes = manifest.icons.map((i: { sizes: string }) => i.sizes);
    expect(sizes).toEqual(expect.arrayContaining(["192x192", "512x512"]));
  });

  test("favicon.svg carries a prefers-color-scheme rule", async ({ request }) => {
    const svg = await (await request.get("/favicon.svg")).text();
    expect(svg).toContain("prefers-color-scheme:dark");
  });

  test.describe("tab icon follows the site theme, not just the OS", () => {
    test.use({ colorScheme: "light", ...savedTheme("light") });
    test("switching to CONGB812 on a light OS swaps the SVG icon, and it survives a locale change", async ({ page }) => {
      const hrefs = () =>
        page
          .locator('head link[rel~="icon"][type="image/svg+xml"]')
          .evaluateAll((links) => links.map((l) => l.getAttribute("href")));
      const expectAll = async (href: string) =>
        expect.poll(async () => (await hrefs()).every((h) => h === href) && (await hrefs()).length > 0).toBe(true);
      await page.goto("/en");
      await expectAll("/favicon-light.svg");

      await page.getByRole("button", { name: "Switch to CONGB812 (dark)" }).click();
      await expectAll("/favicon-dark.svg");

      await page.getByRole("button", { name: "Switch language" }).click();
      await expect(page).toHaveURL(/\/vi$/);
      await expectAll("/favicon-dark.svg");
    });
  });
});
