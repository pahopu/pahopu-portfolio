import { expect, test } from "@playwright/test";

test.describe("smoke", () => {
  test("homepage loads for both locales", async ({ page }) => {
    await page.goto("/en");
    await expect(page).toHaveTitle(/pahopu/i);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    await page.goto("/vi");
    await expect(page).toHaveTitle(/pahopu/i);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("locale switcher navigates between /en and /vi", async ({ page }) => {
    await page.goto("/en");
    await page.getByRole("button", { name: "Switch language" }).click();
    await expect(page).toHaveURL(/\/vi$/);
  });

  test("academic project cards link to their public GitHub repos", async ({ page }) => {
    await page.goto("/en");
    for (const repo of ["CS336_ImageSearch_Project2", "SE102_SuperMarioBros3"]) {
      const link = page.locator(`a[href="https://github.com/pahopu/${repo}"]`);
      await expect(link).toHaveCount(1);
      await expect(link).toHaveAttribute("target", "_blank");
    }
  });

  test("projects grid keeps the intended order and at most 2 highlights per card", async ({ page }) => {
    await page.goto("/en");
    const cards = page.getByTestId("project-card");
    await expect(cards).toHaveCount(6);
    await expect(cards.evaluateAll((els) => els.map((el) => el.getAttribute("data-project-id")))).resolves.toEqual([
      "erp",
      "carelink",
      "uv-portal",
      "uni-voice",
      "image-lens",
      "mario",
    ]);
    await expect(cards.nth(2)).toContainText("Uni-Voice — Water Portal for Blind Users");
    for (const card of await cards.all()) {
      expect(await card.locator("ul > li").count()).toBeLessThanOrEqual(2);
    }
  });

  test("hero keeps a visible View Projects action on mobile", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/en");
    await expect(page.locator("#home").getByRole("link", { name: "View Projects" })).toBeVisible();
  });

  test("sitemap and robots are served", async ({ page }) => {
    const sitemap = await page.request.get("/sitemap.xml");
    expect(sitemap.ok()).toBeTruthy();
    expect(await sitemap.text()).toContain("<urlset");

    const robots = await page.request.get("/robots.txt");
    expect(robots.ok()).toBeTruthy();
    expect(await robots.text()).toContain("Sitemap:");
  });

  // `next build` only compiles this route, it doesn't execute it — a broken
  // Satori render (e.g. an unsupported CSS value) still shows as a clean
  // build but serves an empty image in production. Regression test for
  // exactly that: opengraph-image.tsx using `width: "fit-content"`, which
  // Satori's layout engine rejects.
  test("opengraph-image renders a non-empty PNG", async ({ page }) => {
    const res = await page.request.get("/opengraph-image");
    expect(res.ok()).toBeTruthy();
    expect(res.headers()["content-type"]).toBe("image/png");
    const body = await res.body();
    expect(body.length).toBeGreaterThan(1000);
  });
});
