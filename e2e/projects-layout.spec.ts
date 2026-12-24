import { expect, test, type Page } from "@playwright/test";

// Cards in the row of three: carelink, uv-portal, uni-voice
const ROW = [1, 2, 3];

async function load(page: Page, locale: string) {
  await page.goto(`/${locale}`);
  await page.waitForLoadState("networkidle");
  // let the whileInView entrance finish so measurements are final
  await page.getByTestId("projects-grid").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1800);
}

for (const locale of ["en", "vi"]) {
  for (const width of [1440, 768, 390]) {
    test(`project cards stay compact and never cut text mid-sentence (${locale} @${width}px)`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await load(page, locale);
      // below md the academic cards are collapsed; measure them too
      if (width < 768) await page.getByTestId("projects-more").click();
      const cards = page.getByTestId("project-card");
      const n = await cards.count();
      for (let i = 0; i < n; i++) {
        const card = cards.nth(i);
        const id = await card.getAttribute("data-project-id");
        const featured = id === "erp";

        // at most 5 tags
        const tagCount = await card.locator(".flex.flex-wrap.gap-2 > *").count();
        expect(tagCount, `${id} tags`).toBeLessThanOrEqual(6); // 5 shown + the "+N" counter
        expect(await card.locator("ul > li").count(), `${id} highlights`).toBeLessThanOrEqual(2);

        if (featured) continue;
        // Compact cards: the description and highlight must fit their line clamp — nothing is clipped
        const clipped = await card.evaluate((el) =>
          [...el.querySelectorAll<HTMLElement>("[data-slot=card-description], ul li > span")]
            .filter((n) => n.scrollHeight > n.clientHeight + 1)
            .map((n) => n.textContent),
        );
        expect(clipped, `${id} has clipped text`).toEqual([]);
        // 16:9-ish (or flatter) illustration area on small/medium screens
        const art = (await card.locator("div.relative.overflow-hidden").first().boundingBox())!;
        expect(art.width / art.height, `${id} art ratio`).toBeGreaterThan(1.7);
      }
    });
  }
}

test("three-card row: equal heights, buttons aligned at the bottom", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await load(page, "en");
  const cards = page.getByTestId("project-card");
  const boxes = await Promise.all(ROW.map((i) => cards.nth(i).boundingBox()));
  const heights = boxes.map((b) => Math.round(b!.height));
  expect(new Set(heights).size, `heights ${heights}`).toBe(1);
  // compact: well under the old ~800px
  expect(heights[0]).toBeLessThan(560);

  const footerBottoms = await Promise.all(
    ROW.map((i) => cards.nth(i).locator("[data-slot=card-footer] button, [data-slot=card-footer] a").last().evaluate((el) => Math.round(el.getBoundingClientRect().bottom))),
  );
  expect(Math.max(...footerBottoms) - Math.min(...footerBottoms), `button bottoms ${footerBottoms}`).toBeLessThanOrEqual(1);
});

test("section height is well below the old layout", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await load(page, "en");
  const h = await page.locator("#projects").evaluate((el) => el.getBoundingClientRect().height);
  expect(h).toBeLessThan(2000); // was ~2240 before the compact cards
});
