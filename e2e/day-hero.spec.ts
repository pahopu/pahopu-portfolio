import { expect, test, type Page } from "@playwright/test";
import { savedTheme } from "./theme-choice";

// The painted CONGBDAY hero (scripts/hero-day). Next names the files day-<name>.<hash>.webp.
const ART = /\/day-(wide|tablet|phone|sun|cloud|balloons|plane|scraps|grain)\.[\w-]+\.webp/;

const SIZES = [
  [320, 568], [390, 844], [430, 932], [667, 375], [844, 390], [768, 1024], [820, 1180], [1024, 768], [1024, 1366], [1180, 820],
  [1280, 720], [1366, 768], [1440, 900], [1920, 1080], [2560, 1080],
] as const;

const scene = (page: Page) => page.locator("#home [aria-hidden]:has(picture)");

/** Every painted piece that is cut off, or touches the copy, a button, an icon or (at rest) the music pill. */
const touching = (page: Page, drift?: { plane: string; balloons: string }) =>
  page.evaluate((drift) => {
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
    if (!drift && pill) keepClear.push(["music pill", pill.getBoundingClientRect()]);
    const sky = home.querySelector("[aria-hidden]:has(picture)")!;
    sky.querySelector<HTMLElement>(".plane-drift")!.style.transform = drift?.plane ?? "";
    sky.querySelector<HTMLElement>(".balloon-sway")!.style.transform = drift?.balloons ?? "";
    // the painted part of each picture, without its empty margin: [left, top, right, bottom]
    const painted: Record<string, number[]> = { sun: [0.02, 0.02, 0.98, 0.98], cloud: [0.14, 0.16, 0.86, 0.96], balloons: [0.05, 0.02, 0.95, 0.98], plane: [0.03, 0.12, 0.97, 0.8] };
    const pieces: [string, DOMRect][] = [...sky.querySelectorAll(".ill-float")].map((s) => ["scrap", s.getBoundingClientRect()]);
    for (const img of sky.querySelectorAll<HTMLImageElement>("img:not(picture img)")) {
      const name = img.src.match(/day-(\w+)/)![1], [l, t, r, b] = painted[name], box = img.getBoundingClientRect();
      pieces.push([name, new DOMRect(box.x + box.width * l, box.y + box.height * t, box.width * (r - l), box.height * (b - t))]);
    }
    const bad: string[] = [], frame = home.getBoundingClientRect();
    for (const [piece, p] of pieces) {
      if (!p.width) continue;
      for (const [what, t] of keepClear) if (t.width > 2 && p.left < t.right && p.right > t.left && p.top < t.bottom && p.bottom > t.top) bad.push(`${piece} on "${what}"`);
      if (p.left < 0 || p.right > innerWidth || p.top < frame.top || p.bottom > frame.bottom) bad.push(`${piece} is cut off`);
    }
    return bad;
  }, drift);

test.describe("CONGBDAY hero", () => {
  test.use({ colorScheme: "light", ...savedTheme("light") });

  test("paints the bay, and the plane, balloons and cloud drift", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/en");
    await expect(scene(page)).toHaveCSS("opacity", "1");
    for (const name of ["plane-drift", "balloon-sway", "cloud-drift"]) await expect(page.locator(`#home .${name}`)).toHaveCSS("animation-name", name);
    // until the pictures are in, the sky is a vertical gradient from the stylesheet
    expect(await page.locator("#home").evaluate((el) => getComputedStyle(el).backgroundImage)).toContain("linear-gradient");
  });

  for (const locale of ["vi", "en"]) {
    test(`every piece stays whole and off the copy, the buttons, the icons and the music pill (${locale})`, async ({ page }) => {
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
        // the far points of plane-drift and balloon-sway; the pill only has to be clear at rest
        for (const drift of [
          { plane: "translate(-2%, 2%) rotate(-2deg)", balloons: "rotate(-2.2deg)" },
          { plane: "translate(1%, -4%) rotate(1.5deg)", balloons: "translateY(-2.5%) rotate(2.2deg)" },
          { plane: "translate(3%, 1%) rotate(-1deg)", balloons: "rotate(-2.2deg)" },
        ]) expect.soft(await touching(page, drift), `${width}x${height}, plane at ${drift.plane}`).toEqual([]);
      }
    });
  }

  for (const [width, height, backdrop, limit] of [[1440, 900, "wide", 107], [820, 1180, "tablet", 107], [1024, 768, "tablet", 107], [390, 844, "phone", 91]] as const) {
    test(`loads one backdrop and at most ${limit} KB of pictures at ${width}x${height}`, async ({ page }) => {
      const loaded = new Map<string, number>();
      page.on("response", async (r) => {
        const name = r.url().match(ART)?.[1];
        if (name) loaded.set(name, (await r.body()).length);
      });
      await page.setViewportSize({ width, height });
      await page.goto("/vi");
      await expect.poll(() => [...loaded.keys()].sort()).toEqual([backdrop, "balloons", "cloud", "grain", "plane", "scraps", "sun"].sort());
      expect([...loaded.values()].reduce((a, b) => a + b, 0) / 1024).toBeLessThanOrEqual(limit);
    });
  }

  test("nothing in the scene moves under prefers-reduced-motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/en");
    await expect(scene(page)).toHaveCSS("opacity", "1");
    for (const name of ["plane-drift", "balloon-sway", "cloud-drift", "ill-float"]) await expect(page.locator(`#home .${name}`).first()).toHaveCSS("animation-name", "none");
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

test.describe("CONGB812", () => {
  test.use(savedTheme("dark"));
  test("never loads the day pictures", async ({ page }) => {
    const loaded: string[] = [];
    page.on("request", (r) => ART.test(r.url()) && loaded.push(r.url()));
    await page.goto("/vi");
    await expect(page.locator("#home .boat-drift")).toBeVisible();
    await page.waitForLoadState("networkidle");
    expect(loaded).toEqual([]);
  });
});

test.describe("section decoration", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test.describe("in CONGBDAY", () => {
    test.use(savedTheme("light"));

  test("day stars sit only in the margins, outside the content column", async ({ page }) => {
    await page.goto("/en");
    const result = await page.evaluate(() => {
      const bad: string[] = [];
      let count = 0;
      for (const section of document.querySelectorAll("section:not(#home)")) {
        const column = section.querySelector(".container")!.getBoundingClientRect();
        section.querySelectorAll("svg.animate-float").forEach((svg) => {
          const b = svg.getBoundingClientRect();
          if (!b.width) return;
          count++;
          if (b.right > column.left && b.left < column.right) bad.push(`${section.id}@${Math.round(b.x)}`);
        });
      }
      return { bad, count };
    });
    expect(result.count).toBeGreaterThan(8);
    expect(result.bad).toEqual([]);
  });
  });

  test("night sections use fine stardust, not big flat stars", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/en");
    await expect(page.locator("#projects .stardust")).toBeAttached();
    // day-only stars are not rendered in the dark theme
    expect(await page.locator("#projects svg.animate-float").first().evaluate((el) => getComputedStyle(el.parentElement!).display)).toBe("none");
    // cards get a hairline glow, not the day sparkle
    const shadow = await page.getByTestId("project-card").first().evaluate((el) => getComputedStyle(el).boxShadow);
    expect(shadow).toContain("rgba(87, 151, 207");
  });

  test("night decoration is static under prefers-reduced-motion", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
    await page.goto("/en");
    const names = await page.locator("#about .star-twinkle").evaluateAll((els) => els.map((el) => getComputedStyle(el).animationName));
    expect(names.length).toBeGreaterThan(0);
    expect(new Set(names)).toEqual(new Set(["none"]));
  });
});
