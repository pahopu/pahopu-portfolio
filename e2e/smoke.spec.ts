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

  test("no script ships the whole icon set", async ({ page }) => {
    const sizes: Promise<number>[] = [];
    page.on("response", (r) => {
      if (r.request().resourceType() === "script") sizes.push(r.body().then((b) => b.length));
    });
    await page.goto("/en");
    await page.waitForLoadState("networkidle");
    // the full simple-icons set is over 5 MB uncompressed
    expect(Math.max(...(await Promise.all(sizes)))).toBeLessThan(1_000_000);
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
    await expect(cards).toHaveCount(7);
    await expect(cards.evaluateAll((els) => els.map((el) => el.getAttribute("data-project-id")))).resolves.toEqual([
      "erp",
      "carelink",
      "uv-portal",
      "uni-voice",
      "portfolio",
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
});
