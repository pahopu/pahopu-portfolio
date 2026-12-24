import { expect, test, type Page } from "@playwright/test";

// The first screen: the role never splits, and name, role and introduction never wait for scripts.

const COPY = {
  en: { headline: "Hi, I'm Phuc", role: ".hero-role-text", intro: "I build Vue 3 front-ends" },
  vi: { headline: "Xin chào, mình là Phúc", role: ".hero-role-text", intro: "Mình xây dựng front-end Vue 3" },
};

for (const locale of ["en", "vi"] as const) {
  for (const width of [360, 390]) {
    test(`"Front-End" stays on one line (${locale} @${width}px)`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(`/${locale}`);
      await page.evaluate(() => document.fonts.ready);
      const lines = await page.locator(COPY[locale].role).evaluate((el) => {
        // one rect per character, so a break anywhere inside the word shows up as a second line
        const tops = new Set<number>();
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        const chars: [Node, number][] = [];
        while (walker.nextNode()) {
          const node = walker.currentNode;
          for (let i = 0; i < node.textContent!.length; i++) chars.push([node, i]);
        }
        const start = chars.map(([n, i]) => n.textContent![i]).join("").indexOf("Front-End");
        for (const [node, i] of chars.slice(start, start + "Front-End".length)) {
          const range = document.createRange();
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          tops.add(Math.round(range.getBoundingClientRect().top));
        }
        return start < 0 ? 0 : tops.size;
      });
      expect(lines).toBe(1);
    });
  }
}

const heroParts = (page: Page, locale: "en" | "vi") => [
  page.getByRole("heading", { level: 1 }).getByText(COPY[locale].headline),
  page.locator(COPY[locale].role),
  page.locator("#home").getByText(COPY[locale].intro),
];

/** What the visitor actually sees: `toBeVisible` passes on an element under `opacity: 0`. */
const seenOpacity = (el: Element) => {
  let opacity = 1;
  for (let node: Element | null = el; node; node = node.parentElement) opacity *= Number(getComputedStyle(node).opacity);
  return opacity;
};

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  for (const locale of ["en", "vi"] as const) {
    test(`name, role and introduction are visible (${locale})`, async ({ page }) => {
      await page.goto(`/${locale}`);
      for (const part of heroParts(page, locale)) {
        await expect(part).toBeVisible();
        await expect.poll(() => part.evaluate(seenOpacity)).toBe(1);
      }
    });
  }
});

/* Read where the element really is at both ends of its entrance: an animation name proves nothing about
   movement. Seek just short of the end, never finish(): name and role share the heading's animation. */
const travel = (el: Element) => {
  const animation = el.closest(".enter")?.getAnimations()[0];
  if (!animation) return null;
  animation.currentTime = 0;
  const from = el.getBoundingClientRect().top;
  animation.currentTime = Number(animation.effect!.getComputedTiming().endTime) - 0.01;
  return Math.round(from - el.getBoundingClientRect().top);
};

/* Held paused from a stylesheet adopted before the page exists, so a slow machine cannot let the
   0.6s entrance run out before the test looks. */
const holdEntrances = (page: Page) =>
  page.addInitScript(() => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(".enter { animation-play-state: paused !important; }");
    document.adoptedStyleSheets = [sheet];
  });

test("name, role and introduction rise into place", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await holdEntrances(page);
  await page.goto("/en");
  for (const part of heroParts(page, "en")) expect(await part.evaluate(travel)).toBe(30);
});

test("with reduced motion the hero text is static", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  for (const part of heroParts(page, "en")) {
    const tops = await part.evaluate(async (el) => {
      const seen = new Set<number>();
      for (let frame = 0; frame < 30; frame++) {
        seen.add(Math.round(el.getBoundingClientRect().top));
        await new Promise(requestAnimationFrame);
      }
      return seen.size;
    });
    expect(tops).toBe(1);
    expect(await part.evaluate(seenOpacity)).toBe(1);
  }
});
