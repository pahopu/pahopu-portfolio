import { expect, test, type Page } from "@playwright/test";

async function settle(page: Page, locale: string) {
  await page.goto(`/${locale}`);
  await page.waitForLoadState("networkidle");
  // walk the page so every whileInView section has rendered
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
  });
}

for (const locale of ["en", "vi"]) {
  for (const width of [360, 390, 430]) {
    test.describe(`small screens ${locale} @${width}px`, () => {
      test.use({ viewport: { width, height: 844 } });

      test("no horizontal overflow, and the contact column keeps a 16px gutter on both sides", async ({ page }) => {
        await settle(page, locale);
        const widths = await page.evaluate(() => ({
          viewport: document.documentElement.clientWidth,
          scroll: document.documentElement.scrollWidth,
          body: document.body.scrollWidth,
        }));
        expect(widths.scroll).toBe(widths.viewport);
        expect(widths.body).toBe(widths.viewport);

        // sections clip with overflow-hidden, so also check the content itself stays inside the page padding
        const gutters = await page.evaluate(() => {
          const vw = document.documentElement.clientWidth;
          const cards = [
            ...document.querySelectorAll<HTMLElement>("#contact a, #contact form, #contact h2"),
          ].filter((el) => el.getBoundingClientRect().width > 0);
          return cards.map((el) => {
            const r = el.getBoundingClientRect();
            return { text: (el.textContent ?? "").slice(0, 30), left: Math.round(r.left), right: Math.round(vw - r.right) };
          });
        });
        for (const g of gutters) {
          expect(g.right, `"${g.text}" right gutter`).toBeGreaterThanOrEqual(15);
          expect(g.left, `"${g.text}" left gutter`).toBeGreaterThanOrEqual(15);
        }
      });

      test("the Spotify pill steps aside while the contact form is on screen", async ({ page }) => {
        // only the floating pill (640px up) can cover a field; phones dock the launcher in the header
        await page.setViewportSize({ width: 700, height: 844 });
        await settle(page, locale);
        const pill = page.getByRole("button", { name: /pahopu's picks|nhạc của pahopu/ });
        await page.evaluate(() => window.scrollTo(0, 0));
        await expect(pill).toBeVisible();
        const wrapper = pill.locator("xpath=..");
        // opacity eases over 200 ms: poll the number instead of matching a mid-transition string
        const opacity = () => wrapper.evaluate((el) => Number(getComputedStyle(el).opacity));
        await expect.poll(opacity).toBeGreaterThan(0.95);

        await page.locator("#contact form").scrollIntoViewIfNeeded();
        await expect.poll(opacity).toBeLessThan(0.05);
        await expect(wrapper).toHaveCSS("pointer-events", "none");

        // keyboard users still get it back
        await pill.focus();
        await expect.poll(opacity).toBeGreaterThan(0.95);
      });

      test("name, email and subject placeholders fit their fields", async ({ page }) => {
        await settle(page, locale);
        for (const field of [
          page.locator("#contact form").locator('input[name="user_name"]'),
          page.locator("#contact form").locator('input[type="email"]'),
          page.locator("#contact form").locator('input[name="subject"]'),
        ]) {
          const placeholder = (await field.getAttribute("placeholder"))!;
          const fits = await field.evaluate((el, text) => {
            const cs = getComputedStyle(el);
            const probe = document.createElement("span");
            probe.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font:${cs.font}`;
            probe.textContent = text;
            document.body.appendChild(probe);
            const w = probe.getBoundingClientRect().width;
            probe.remove();
            return w <= el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
          }, placeholder);
          expect(fits, `placeholder "${placeholder}" is cut off`).toBe(true);
        }
      });
    });
  }
}
