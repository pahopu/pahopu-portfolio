import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { savedTheme } from "./theme-choice";

// Runs only with E2E_DRAFTS=1 (pnpm run test:e2e:drafts): a build made with NEXT_PUBLIC_SHOW_DRAFTS=1.
// The e2e builds contain a draft fixture article, so this is independent of the real articles.
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];
const SLUG = "e2e-draft-fixture";
const DRAFT = `/en/writing/${SLUG}`;
const TITLE = "E2E draft fixture: a draft that must stay hidden";

async function audit(page: Page) {
  await page.waitForLoadState("networkidle");
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(
    violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`),
  ).toEqual([]);
}

test.describe("draft preview (NEXT_PUBLIC_SHOW_DRAFTS=1)", () => {
  test("a draft renders with a Draft badge and the right structure", async ({ page }) => {
    const res = await page.goto(DRAFT);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(TITLE);
    await expect(page.locator("article").getByText("Draft", { exact: true })).toBeVisible();
    await expect(page.locator("#article-body")).toHaveAttribute("lang", "en");
    await expect(page.locator("#article-body code", { hasText: "code-span" })).toBeVisible();

    const h2s = await page.locator("#article-body h2").allTextContents();
    expect(h2s).toEqual(["First section", "Second section"]);
    await expect(page.getByRole("navigation", { name: "On this page" }).getByRole("link")).toHaveText(h2s);

    const table = page.getByRole("table");
    await expect(table.locator("caption")).toHaveText(/wider than a phone screen/);
    await expect(table.locator('th[scope="col"]')).toHaveCount(3);
    await expect(table.locator('th[scope="row"]')).toHaveCount(2);
  });

  test("it is noindex and absent from nav, sitemap and JSON-LD", async ({ page, request }) => {
    await page.goto(DRAFT);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(ld.join(" ")).not.toContain('"Article"');
    expect(ld.join(" ")).not.toContain(SLUG);

    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).not.toContain(SLUG);
  });

  test("the list shows it with a badge next to the published article", async ({ page }) => {
    await page.goto("/en/writing");
    const card = page.getByRole("listitem").filter({ hasText: TITLE });
    await expect(card.getByText("Draft", { exact: true })).toBeVisible();
    await expect(page.getByText("Draft", { exact: true })).toHaveCount(1);
    await card.getByRole("link", { name: TITLE }).click();
    await expect(page).toHaveURL(new RegExp(`${DRAFT}$`));
  });

  test("the Vietnamese preview carries the English note", async ({ page }) => {
    await page.goto(`/vi/writing/${SLUG}`);
    await expect(page.getByText("Bài viết này được viết bằng tiếng Anh.")).toBeVisible();
    await expect(page.getByText("Bản nháp", { exact: true })).toBeVisible();
  });

  for (const scheme of ["light", "dark"] as const) {
    test.describe(`axe (${scheme})`, () => {
      test.use({ colorScheme: scheme, ...savedTheme(scheme), contextOptions: { reducedMotion: "reduce" } });

      for (const path of [DRAFT, `/vi/writing/${SLUG}`, "/en/writing"]) {
        test(`${path} has no WCAG A/AA violations`, async ({ page }) => {
          await page.goto(path);
          await audit(page);
        });
      }
    });
  }
});
