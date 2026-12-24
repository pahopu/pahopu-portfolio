import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { carPricePredictionRealListings as PAPER } from "../src/content/writing/car-price-prediction-real-listings";
import { screenReaderTestingWebview as REAL } from "../src/content/writing/screen-reader-testing-webview";
import { localizeArticle } from "../src/content/writing";
import { savedTheme } from "./theme-choice";

// Normal build: the e2e builds also hold a draft fixture article, which must never reach the home page.
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];
const LOCALES = [
  { locale: "en", label: "Writing", read: "Read the article", all: "All writing", chip: "English" },
  { locale: "vi", label: "Bài viết", read: "Đọc bài viết", all: "Tất cả bài viết", chip: "Tiếng Việt" },
] as const;

async function load(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
}

test.describe("home Writing teaser", () => {
  test.skip(!REAL.published, "the article is currently unpublished");

  for (const { locale, label, read, all, chip } of LOCALES) {
    test(`/${locale} lists the published articles and links to them`, async ({ page }) => {
      await load(page, `/${locale}`);
      const block = page.locator("#writing-preview");
      await expect(block).toHaveCount(1);
      await expect(block.getByText(label, { exact: true })).toBeVisible();

      // heading order: Experience h2, then this h2, then Contact h2
      const h2s = await page.locator("main h2").evaluateAll((els) => els.map((el) => el.closest("section")?.id));
      const i = h2s.indexOf("writing-preview");
      expect(h2s[i - 1]).toBe("experience");
      expect(h2s[i + 1]).toBe("contact");

      const cards = block.getByTestId("writing-preview-card");
      await expect(cards).toHaveCount(2); // the draft fixture and any other draft stay out
      // newest first
      const shown = [PAPER, REAL].map((a) => localizeArticle(a, locale));
      await expect(cards.getByRole("heading", { level: 3 })).toHaveText(shown.map((a) => a.title));
      for (const [index, article] of shown.entries()) {
        const card = cards.nth(index);
        await expect(card.getByText(chip, { exact: true })).toBeVisible();
        await expect(card.locator("time")).toHaveAttribute("datetime", article.date);
        const link = card.getByRole("link");
        await expect(link).toHaveCount(1);
        await expect(link).toHaveAccessibleName(`${read}: ${article.title}`);
        await expect(link).toHaveAttribute("href", `/${locale}/writing/${article.slug}`);
      }
      await expect(block.getByRole("link", { name: all })).toHaveAttribute("href", `/${locale}/writing`);
      await expect(page.locator("body")).not.toContainText("E2E draft fixture");
    });

    test(`/${locale} the whole card opens the article`, async ({ page }) => {
      await load(page, `/${locale}`);
      const card = page.locator("#writing-preview").getByTestId("writing-preview-card").filter({ hasText: localizeArticle(REAL, locale).title });
      await card.scrollIntoViewIfNeeded();
      // click the description by coordinates: the link's overlay sits on top, so a locator click is "intercepted"
      const box = (await card.locator("p").last().boundingBox())!;
      await page.mouse.click(box.x + 10, box.y + 6);
      await expect(page).toHaveURL(new RegExp(`/${locale}/writing/${REAL.slug}$`));
    });

    test(`/${locale} footer has a keyboard reachable ${label} link`, async ({ page }) => {
      await load(page, `/${locale}`);
      const link = page.locator("footer").getByRole("link", { name: label, exact: true });
      await expect(link).toHaveAttribute("href", `/${locale}/writing`);
      await link.focus();
      await expect(link).toBeFocused();
      expect(await link.evaluate((el) => getComputedStyle(el).boxShadow)).not.toBe("none");
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(new RegExp(`/${locale}/writing$`));
    });

    test(`/${locale} the card shows a focus ring when tabbed to`, async ({ page }) => {
      await load(page, `/${locale}`);
      const link = page.locator("#writing-preview").getByTestId("writing-preview-card").filter({ hasText: localizeArticle(REAL, locale).title }).getByRole("link");
      await link.focus();
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      await expect(link).toBeFocused();
      const ring = await link
        .locator("xpath=ancestor::*[@data-testid='writing-preview-card']")
        .evaluate((el) => getComputedStyle(el).boxShadow);
      expect(ring).not.toBe("none");
    });
  }

  for (const scheme of ["light", "dark"] as const) {
    test.describe(`axe (${scheme})`, () => {
      test.use({ colorScheme: scheme, ...savedTheme(scheme), contextOptions: { reducedMotion: "reduce" } });

      for (const { locale } of LOCALES) {
        for (const width of [1440, 390]) {
          test(`/${locale} @${width}px: block and footer have no WCAG A/AA violations`, async ({ page }) => {
            await page.setViewportSize({ width, height: 900 });
            await load(page, `/${locale}`);
            await page.locator("#writing-preview").scrollIntoViewIfNeeded();
            const { violations } = await new AxeBuilder({ page })
              .withTags(TAGS)
              .include("#writing-preview")
              .include("footer")
              .analyze();
            expect(
              violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`),
            ).toEqual([]);
          });
        }
      }
    });
  }

  for (const { locale } of LOCALES) {
    test(`/${locale} does not scroll sideways at 390px`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await load(page, `/${locale}`);
      await page.locator("#writing-preview").scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
      const box = (await page.locator("#writing-preview").boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(390);
    });
  }
});

/** The lowest opacity between an element and the root: 0 while an entrance still hides it. */
const opacityOf = (page: Page, selector: string) =>
  page.locator(selector).evaluateAll((els) =>
    els.map((el) => {
      let o = 1;
      for (let n: Element | null = el; n; n = n.parentElement) o *= Number(getComputedStyle(n).opacity);
      return o;
    }),
  );
const PARTS = "#writing-preview [data-reveal]";

test.describe("home Writing teaser entrance", () => {
  test.skip(!REAL.published, "the article is currently unpublished");

  test("the heading, cards and link stay hidden until scrolled to, then reveal", async ({ page }) => {
    await load(page, "/en");
    // heading block, two cards, "All writing"
    await expect.poll(() => opacityOf(page, PARTS)).toEqual([0, 0, 0, 0]);
    await page.locator("#writing-preview").evaluate((el) => el.scrollIntoView({ block: "center" }));
    await expect.poll(() => opacityOf(page, PARTS)).toEqual([1, 1, 1, 1]);
  });

  test("a direct load at the section's anchor shows it", async ({ page }) => {
    await load(page, "/en#writing-preview");
    await expect.poll(() => opacityOf(page, PARTS)).toEqual([1, 1, 1, 1]);
  });

  test("it is visible after going to /writing and back", async ({ page }) => {
    await load(page, "/en");
    await page.locator("#writing-preview").getByRole("link", { name: "All writing" }).click();
    await expect(page).toHaveURL(/\/en\/writing$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/en$/);
    await page.locator("#writing-preview").evaluate((el) => el.scrollIntoView({ block: "center" }));
    await expect.poll(() => opacityOf(page, PARTS)).toEqual([1, 1, 1, 1]);
  });

  test.describe("with reduced motion", () => {
    test.use({ contextOptions: { reducedMotion: "reduce" } });
    test("nothing is ever hidden", async ({ page }) => {
      await load(page, "/en");
      expect(await opacityOf(page, PARTS)).toEqual([1, 1, 1, 1]);
    });
  });

  test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });
    test("the server-rendered block is visible", async ({ page }) => {
      await page.goto("/en");
      expect(await opacityOf(page, PARTS)).toEqual([1, 1, 1, 1]);
      await expect(page.locator("#writing-preview")).toContainText(REAL.title);
    });
  });
});
