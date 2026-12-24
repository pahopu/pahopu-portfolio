import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { savedTheme } from "./theme-choice";

const DOI = "https://doi.org/10.5815/ijitcs.2026.01.07";
const WRITEUP = "/writing/car-price-prediction-real-listings";
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

const PARTS = [
  { path: "", selector: '[data-testid="about-publication"]' },
  { path: "/writing", selector: 'section[aria-labelledby="publications-heading"]' },
];

for (const locale of ["en", "vi"]) {
  for (const { path, selector } of PARTS) {
    const url = `/${locale}${path}`;

    test(`${url} links the paper by DOI in a new tab, and its write-up`, async ({ page }) => {
      await page.goto(url);
      const links = page.locator(selector).getByRole("link");
      await expect(links).toHaveCount(2);
      const writeup = locale === "en" ? "Plain-language write-up" : "Bài giải thích dễ hiểu";
      await expect(page.locator(selector).getByRole("link", { name: writeup, exact: true })).toHaveAttribute("href", `/${locale}${WRITEUP}`);
      const link = page.locator(selector).locator(`a[href="${DOI}"]`);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", "noopener noreferrer");
      await expect(link).toContainText(locale === "en" ? "opens in a new tab" : "mở trong tab mới");
    });

    test(`${url} publication does not overflow at 390px`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(url);
      await expect(page.locator(selector)).toBeAttached();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
      const box = (await page.locator(selector).boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(390);
    });

    for (const scheme of ["light", "dark"] as const) {
      test.describe(scheme, () => {
        test.use({ colorScheme: scheme, ...savedTheme(scheme), contextOptions: { reducedMotion: "reduce" } });

        test(`${url} publication has no WCAG A/AA violations (${scheme})`, async ({ page }) => {
          await page.goto(url);
          await page.waitForLoadState("networkidle");
          await page.locator(selector).scrollIntoViewIfNeeded();
          // The About card fades in; audit only once it is opaque
          await expect
            .poll(() =>
              page.locator(selector).evaluate((el) => {
                let o = 1;
                for (let n: Element | null = el; n; n = n.parentElement) o *= Number(getComputedStyle(n).opacity);
                return o;
              }),
            )
            .toBeGreaterThan(0.999);
          const { violations } = await new AxeBuilder({ page }).include(selector).withTags(TAGS).analyze();
          expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
        });
      });
    }
  }
}
