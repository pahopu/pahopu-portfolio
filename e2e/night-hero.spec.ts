import { expect, test, type Page } from "@playwright/test";
import { savedTheme } from "./theme-choice";

// The painted CONGB812 hero (scripts/hero-night). Next names the files <name>.<hash>.webp.
const ART = /\/(wide|tablet|phone|boat|moon|mist|stars|grain)\.[\w-]+\.webp/;

const SIZES = [
  [320, 640], [390, 844], [430, 932], [667, 375], [844, 390], [768, 1024], [820, 1180], [1024, 768], [1024, 1366], [1180, 820],
  [1280, 720], [1366, 768], [1440, 900], [1920, 1080], [2560, 1080],
] as const;

const scene = (page: Page) => page.locator("#home [aria-hidden]:has(> picture)");

/** Every star, the moon and the boat that touches the copy, a button or (at rest) the music pill. */
const touching = (page: Page, shift = "") =>
  page.evaluate((shift) => {
    const home = document.querySelector("#home")!;
    const keepClear: [string, DOMRect][] = [...home.querySelectorAll(".container a")].map((a) => [a.textContent || a.getAttribute("aria-label")!, a.getBoundingClientRect()]);
    const walker = document.createTreeWalker(home.querySelector(".container")!, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.textContent?.trim() || node.parentElement?.closest(".sr-only")) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const r of range.getClientRects()) keepClear.push([node.textContent, r]);
    }
    const pill = [...document.querySelectorAll("button")].find((b) => /pahopu's picks|nhạc của pahopu/.test(b.getAttribute("aria-label") ?? b.textContent ?? ""));
    if (!shift && pill) keepClear.push(["music pill", pill.getBoundingClientRect()]);
    const sky = home.querySelector(":has(> picture)")!;
    sky.querySelector<HTMLElement>(".boat-drift")!.style.transform = shift;
    const pieces: [string, DOMRect][] = [...sky.querySelectorAll(".star-twinkle")].map((s) => ["star", s.getBoundingClientRect()]);
    const [moon] = sky.querySelectorAll(":scope > div img");
    pieces.push(["moon", moon.getBoundingClientRect()]);
    // the hull and sail, without the empty margin of the picture: 5-95% across, 9-78% down
    const b = sky.querySelector(".boat-drift img")!.getBoundingClientRect();
    pieces.push(["boat", new DOMRect(b.x + b.width * 0.05, b.y + b.height * 0.09, b.width * 0.9, b.height * 0.69)]);
    const bad: string[] = [];
    for (const [piece, p] of pieces) {
      if (!p.width) continue;
      for (const [what, t] of keepClear) if (t.width > 2 && p.left < t.right && p.right > t.left && p.top < t.bottom && p.bottom > t.top) bad.push(`${piece} on "${what}"`);
      if (piece !== "star" && (p.left < 0 || p.right > innerWidth || p.top < home.getBoundingClientRect().top)) bad.push(`${piece} is cut off`);
    }
    return bad;
  }, shift);

test.describe("CONGB812 hero", () => {
  for (const locale of ["vi", "en"]) {
    test(`stars, moon and boat stay whole and off the copy, the buttons and the music pill (${locale})`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`/${locale}`);
      await expect(scene(page)).toHaveCSS("opacity", "1");
      await page.evaluate(() => document.fonts.ready);
      const pill = page.getByRole("button", { name: /pahopu's picks|nhạc của pahopu/ });
      for (const [width, height] of SIZES) {
        await page.setViewportSize({ width, height });
        await expect(pill).toBeVisible();
        // the site's reduced-motion rule turns a resize into transitions of 0.01ms: let them end
        await expect.poll(() => scene(page).evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
        expect.soft(await touching(page), `${width}x${height} at rest`).toEqual([]);
        // the far points of boat-drift; the pill only has to be clear at rest
        for (const shift of ["translate(18px, -12px) rotate(1.5deg)", "translate(-6px, -4px) rotate(-1deg)"]) {
          expect.soft(await touching(page, shift), `${width}x${height}, boat at ${shift}`).toEqual([]);
        }
      }
    });
  }

  for (const [width, height, limit] of [[1440, 900, 116], [820, 1180, 116], [390, 844, 91]] as const) {
    test(`loads one backdrop and at most ${limit} KB of pictures at ${width}x${height}`, async ({ page }) => {
      const loaded = new Map<string, number>();
      page.on("response", async (r) => {
        const name = r.url().match(ART)?.[1];
        if (name) loaded.set(name, (await r.body()).length);
      });
      await page.setViewportSize({ width, height });
      await page.goto("/vi");
      // all six pictures; a slow runner can be network-idle before the scene asks for them
      await expect.poll(() => loaded.size, { timeout: 15_000 }).toBeGreaterThanOrEqual(6);
      await page.waitForLoadState("networkidle");
      expect([...loaded.keys()].filter((n) => ["wide", "tablet", "phone"].includes(n))).toEqual([width > height ? "wide" : width < 600 ? "phone" : "tablet"]);
      expect([...loaded.values()].reduce((a, b) => a + b, 0) / 1024).toBeLessThanOrEqual(limit);
    });
  }

  test("nothing in the scene moves under prefers-reduced-motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/vi");
    await expect(scene(page)).toHaveCSS("opacity", "1");
    await expect.poll(() => scene(page).evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
  });

  test("the introduction stays the largest contentful paint", async ({ page }) => {
    await page.addInitScript(() => {
      new PerformanceObserver((list) => {
        for (const e of list.getEntries() as (PerformanceEntry & { element?: Element })[]) (window as unknown as { __lcp: string }).__lcp = e.element?.tagName ?? "";
      }).observe({ type: "largest-contentful-paint", buffered: true });
    });
    await page.goto("/vi");
    await expect(scene(page)).toHaveCSS("opacity", "1");
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => (window as unknown as { __lcp: string }).__lcp)).toMatch(/^(P|SPAN|H1)$/);
  });
});

test.describe("CONGBDAY", () => {
  test.use(savedTheme("light"));
  test("never loads the night pictures", async ({ page }) => {
    const loaded: string[] = [];
    page.on("request", (r) => ART.test(r.url()) && loaded.push(r.url()));
    await page.goto("/vi");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("#home .plane-drift")).toBeVisible();
    expect(loaded).toEqual([]);
  });
});
