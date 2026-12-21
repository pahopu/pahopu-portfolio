import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { screenReaderTestingWebview as REAL } from "../src/content/writing/screen-reader-testing-webview";

// Normal build. The e2e builds also contain a draft fixture article (NEXT_PUBLIC_E2E_DRAFT_FIXTURE=1),
// which must never show up anywhere because SHOW_DRAFTS is off here.
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];
const SITE = "https://pahopu-portfolio.vercel.app";
const FIXTURE = "e2e-draft-fixture";

async function audit(page: Page) {
  await page.waitForLoadState("networkidle");
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(
    violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`),
  ).toEqual([]);
}

test.describe("a draft stays hidden in a normal build", () => {
  for (const locale of ["en", "vi"]) {
    test(`/${locale}/writing/${FIXTURE} is a themed 404`, async ({ page }) => {
      const res = await page.goto(`/${locale}/writing/${FIXTURE}`);
      expect(res?.status()).toBe(404);
      await expect(page.getByRole("heading", { level: 1, name: /Lost in the stars|Lạc giữa các vì sao/ })).toBeVisible();
    });
  }

  test("it is not in the list, sitemap, JSON-LD or the page source", async ({ page, request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).not.toContain(FIXTURE);

    await page.goto("/en/writing");
    await expect(page.getByText("Draft", { exact: true })).toHaveCount(0);
    expect(await page.content()).not.toContain("E2E draft fixture");

    const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(ld.join(" ")).not.toContain(FIXTURE);
  });
});

test.describe("the published article", () => {
  test.skip(!REAL.published, "the article is currently unpublished");
  const URL_EN = `/en/writing/${REAL.slug}`;
  const URL_VI = `/vi/writing/${REAL.slug}`;

  for (const [locale, label] of [["en", "Writing"], ["vi", "Bài viết"]] as const) {
    test(`/${locale} nav shows ${label} and it opens the list`, async ({ page }) => {
      await page.goto(`/${locale}`);
      await page.getByRole("navigation").getByRole("link", { name: label, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`/${locale}/writing$`));
      await expect(page.getByRole("heading", { level: 1, name: label })).toBeVisible();
    });

    test(`/${locale} mobile menu shows ${label}`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`/${locale}`);
      await page.getByRole("button", { name: "Open menu" }).click();
      await expect(page.getByRole("dialog").getByRole("link", { name: label })).toBeVisible();
    });
  }

  test("the list shows the article, without a Draft badge", async ({ page }) => {
    await page.goto("/en/writing");
    const card = page.getByRole("listitem").filter({ hasText: REAL.title });
    await expect(card).toHaveCount(1);
    await expect(card.getByText("Draft", { exact: true })).toHaveCount(0);
    await card.getByRole("link", { name: REAL.title }).click();
    await expect(page).toHaveURL(new RegExp(`${URL_EN}$`));
  });

  test("the English article is reachable and well formed", async ({ page }) => {
    const res = await page.goto(URL_EN);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(REAL.title);
    await expect(page.locator("#article-body")).toHaveAttribute("lang", "en");
    await expect(page.getByText("Draft", { exact: true })).toHaveCount(0);
    await expect(page.getByText("This article is written in English.")).toHaveCount(0);
    await expect(page.locator("time")).toHaveAttribute("datetime", REAL.date);
    await expect(page.getByRole("link", { name: "Back to Writing" })).toHaveAttribute("href", "/en/writing");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /^index/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${SITE}${URL_EN}`);
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", "article");
    await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute("content", /opengraph-image/);
  });

  test("the Vietnamese article keeps the English body and says so", async ({ page }) => {
    const res = await page.goto(URL_VI);
    expect(res?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", "vi");
    await expect(page.getByText("Bài viết này được viết bằng tiếng Anh.")).toBeVisible();
    await expect(page.locator("#article-body")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { level: 1 })).toHaveAttribute("lang", "en");
    await expect(page.getByRole("link", { name: "Quay lại Bài viết" })).toHaveAttribute("href", "/vi/writing");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${SITE}${URL_VI}`);
  });

  test("Article JSON-LD is valid and the sitemap lists both locales", async ({ page, request }) => {
    await page.goto(URL_EN);
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const article = blocks.map((b) => JSON.parse(b)).find((d) => d["@type"] === "Article");
    expect(article).toMatchObject({
      "@context": "https://schema.org",
      "@type": "Article",
      headline: REAL.title,
      description: REAL.description,
      datePublished: REAL.date,
      inLanguage: "en",
      url: `${SITE}${URL_EN}`,
      author: { "@id": `${SITE}/#person` },
    });

    const sitemap = await (await request.get("/sitemap.xml")).text();
    for (const url of [`${SITE}/en/writing`, `${SITE}/vi/writing`, `${SITE}${URL_EN}`, `${SITE}${URL_VI}`]) {
      expect(sitemap).toContain(`<loc>${url}</loc>`);
    }
  });

  test("the table and table of contents of the article", async ({ page }) => {
    await page.goto(URL_EN);
    const h2s = await page.locator("#article-body h2").allTextContents();
    expect(h2s.length).toBeGreaterThan(1);
    await expect(page.getByRole("navigation", { name: "On this page" }).getByRole("link")).toHaveText(h2s);
    const table = page.getByRole("table");
    await expect(table.locator("caption")).not.toBeEmpty();
    await expect(table.locator('th[scope="col"]')).toHaveCount(3);
    await expect(table.locator('th[scope="row"]')).toHaveCount(4);
  });

  for (const scheme of ["light", "dark"] as const) {
    test.describe(`axe (${scheme})`, () => {
      test.use({ colorScheme: scheme, contextOptions: { reducedMotion: "reduce" } });

      for (const path of [URL_EN, URL_VI, "/en/writing", "/vi/writing"]) {
        test(`${path} has no WCAG A/AA violations`, async ({ page }) => {
          await page.goto(path);
          await audit(page);
        });
      }

      test("mobile article has no violations", async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 });
        await page.goto(URL_EN);
        await audit(page);
      });
    });
  }

  test("on mobile the page does not scroll sideways and the table scrolls in its own region", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(URL_EN);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    const region = page.getByRole("region", { name: /four groups/ });
    await expect(region).toHaveAttribute("tabindex", "0");
    expect(await region.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
    await region.focus();
    await expect(region).toBeFocused();
  });

  test("the skip link is reachable by keyboard and lands on the article body", async ({ page }) => {
    await page.goto(URL_EN);
    const skip = page.getByRole("link", { name: "Skip to the article" });
    await skip.focus();
    await expect(skip).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#article-body$/);
  });
});
