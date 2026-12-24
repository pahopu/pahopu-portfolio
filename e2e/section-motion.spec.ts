import { expect, test, type Page } from "@playwright/test";

// The home sections' scroll reveals: still under reduced motion, visible without JavaScript.

const SIZES = [
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
];

/** Record, every frame, how far anything in <main> strays from where it was first seen (document coordinates). */
const watchPositions = (page: Page) =>
  page.evaluate(() => {
    const w = window as unknown as { moved: Set<string>; first: WeakMap<Element, [number, number]> };
    w.moved = new Set();
    w.first = new WeakMap();
    const frame = () => {
      for (const el of document.querySelectorAll("main *")) {
        const box = el.getBoundingClientRect();
        if (!box.width && !box.height) continue;
        const at: [number, number] = [box.left + scrollX, box.top + scrollY];
        const was = w.first.get(el);
        if (!was) w.first.set(el, at);
        else if (Math.abs(was[0] - at[0]) > 1 || Math.abs(was[1] - at[1]) > 1)
          w.moved.add(`${el.closest("section")?.id}: ${el.tagName} "${el.textContent?.trim().slice(0, 30)}"`);
      }
      requestAnimationFrame(frame);
    };
    frame();
  });

const moved = (page: Page) => page.evaluate(() => [...(window as unknown as { moved: Set<string> }).moved]);

/** Forget what was seen so far, after a change that legitimately reflows the page. */
const rebase = (page: Page) =>
  page.evaluate(() => {
    const w = window as unknown as { moved: Set<string>; first: WeakMap<Element, [number, number]> };
    w.moved.clear();
    w.first = new WeakMap();
  });

const scrollThrough = async (page: Page) => {
  const end = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y <= end; y += 300) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await page.waitForTimeout(80);
  }
  await page.waitForTimeout(1500);
};

const load = async (page: Page, locale: string) => {
  await page.goto(`/${locale}`);
  await page.evaluate(() => document.fonts.ready);
};

/** What the visitor sees: the lowest of an element's opacity and its ancestors'. */
const faded = (page: Page, selector: string) =>
  page.locator(selector).evaluateAll((els) =>
    els.flatMap((el) => {
      let o = 1;
      for (let n: Element | null = el; n; n = n.parentElement) o *= Number(getComputedStyle(n).opacity);
      return o === 1 ? [] : [el.textContent?.trim().slice(0, 30)];
    }),
  );

for (const size of SIZES) {
  test.describe(`home sections @${size.width}px`, () => {
    test.use({ viewport: size });

    test("with reduced motion nothing changes position, on load, on scroll or on Show more", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await load(page, "en");
      await watchPositions(page);
      await page.waitForTimeout(1000);
      await scrollThrough(page);
      expect(await moved(page)).toEqual([]);

      const more = page.getByTestId("projects-more");
      if (await more.isVisible()) {
        await more.scrollIntoViewIfNeeded();
        await more.click();
        // park the pointer: left over the page, it would hover (and lift) whatever scrolls under it
        await page.mouse.move(0, 0);
        await rebase(page);
        await scrollThrough(page);
        expect(await moved(page)).toEqual([]);
      }
      expect(await faded(page, "main [data-reveal]")).toEqual([]);
    });

    test("with motion allowed the sections still rise on scroll and end visible", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await load(page, "en");
      const aboutHeading = page.locator("#about h2");
      await expect.poll(() => faded(page, "#about h2")).toHaveLength(1);
      await watchPositions(page);
      await scrollThrough(page);
      const movers = await moved(page);
      for (const id of ["about", "skills", "projects", "experience", "contact"]) {
        expect(movers.filter((m) => m.startsWith(`${id}: H2`)), `${id} heading rises`).toHaveLength(1);
      }
      await expect(aboutHeading).toBeVisible();

      const more = page.getByTestId("projects-more");
      if (await more.isVisible()) {
        await more.scrollIntoViewIfNeeded();
        await more.click();
        // park the pointer: left over the page, it would hover (and lift) whatever scrolls under it
        await page.mouse.move(0, 0);
        await rebase(page);
        await scrollThrough(page);
        expect((await moved(page)).filter((m) => m.startsWith("projects: DIV")).length).toBeGreaterThan(0);
      }
      await expect.poll(() => faded(page, "main [data-reveal]")).toEqual([]);
    });
  });
}

test.describe("home sections without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  for (const size of SIZES) {
    for (const locale of ["en", "vi"]) {
      test(`every section's content is visible (${locale} @${size.width}px)`, async ({ page }) => {
        await page.setViewportSize(size);
        await page.goto(`/${locale}`);
        const content = "main section :is(h2, h3, p, li, [data-testid=project-card])";
        // polled: the hero text is still fading in from CSS right after load
        await expect.poll(() => faded(page, content)).toEqual([]);
        for (const card of await page.getByTestId("project-card").all()) await expect(card).toBeVisible();
        await expect(page.getByTestId("projects-more")).toBeHidden();
      });
    }
  }
});
