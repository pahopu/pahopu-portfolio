import { expect, test } from "@playwright/test";
import { savedTheme } from "./theme-choice";

test.describe("CONGBDAY hero", () => {
  test.use({ colorScheme: "light", ...savedTheme("light") });

  test("draws a sun, a paper plane and confetti, and the plane drifts", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/en");
    const plane = page.locator("#home .plane-drift");
    await expect(plane).toBeVisible();
    expect(await plane.evaluate((el) => getComputedStyle(el).animationName)).toBe("plane-drift");
    await expect(page.locator("#home .balloon-sway")).toBeAttached();
    // the sky is a vertical gradient from the stylesheet, not a flat colour
    const bg = await page.locator("#home").evaluate((el) => getComputedStyle(el).backgroundImage);
    expect(bg).toContain("linear-gradient");
  });

  test("prefers-reduced-motion freezes the plane, balloons, sun and sparkles", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/en");
    await expect(page.locator("#home .plane-drift")).toBeVisible();
    for (const sel of [".plane-drift", ".balloon-sway", ".sun-spin", ".star-twinkle", ".cloud-near"]) {
      expect(await page.locator(`#home ${sel}`).first().evaluate((el) => getComputedStyle(el).animationName), sel).toBe("none");
    }
  });

  test("keeps decoration out of the text column through the whole drift cycle", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    for (const locale of ["en", "vi"]) {
      for (const width of [1440, 1024, 390]) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(`/${locale}`);
        await page.waitForTimeout(1500);
        // sample the plane/balloon cycles at start, middle and end (paused, so the check is deterministic)
        for (const at of [0, 9, 18]) {
          await page.addStyleTag({
            content: `#home .plane-drift, #home .balloon-sway { animation-play-state: paused !important; animation-delay: -${at}s !important; }`,
          });
          const overlaps = await page.evaluate(() => {
            const home = document.querySelector("#home")!;
            const texts: DOMRect[] = [];
            const walker = document.createTreeWalker(home.querySelector(".container")!, NodeFilter.SHOW_TEXT);
            while (walker.nextNode()) {
              const n = walker.currentNode;
              if (!n.textContent?.trim() || n.parentElement?.closest(".sr-only")) continue;
              const r = document.createRange();
              r.selectNodeContents(n);
              texts.push(...[...r.getClientRects()].filter((x) => x.width > 2));
            }
            const bad: string[] = [];
            home.querySelectorAll(":scope > div:first-child svg").forEach((svg) => {
              const b = svg.getBoundingClientRect();
              if (!b.width) return;
              // clouds and the sun's halo are soft backdrop; hard-edged pieces must stay clear of the copy
              const vb = svg.getAttribute("viewBox");
              if (vb === "0 0 200 200" || vb === "0 0 220 120") return;
              if (texts.some((t) => b.left < t.right + 3 && b.right > t.left - 3 && b.top < t.bottom + 3 && b.bottom > t.top - 3)) bad.push(`${vb}`);
            });
            return bad;
          });
          expect(overlaps, `${locale} @${width}px, t=${at}s`).toEqual([]);
        }
      }
    }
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
