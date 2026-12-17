import { expect, test } from "@playwright/test";

const html = (page: import("@playwright/test").Page) => page.locator("html");

test.describe("theme switch (CONGBDAY light / CONGB812 dark)", () => {
  test.describe("prefers dark", () => {
    test.use({ colorScheme: "dark" });
    test("defaults to CONGB812 when the OS prefers dark", async ({ page }) => {
      await page.goto("/en");
      await expect(html(page)).toHaveClass(/dark/);
      await expect(page.getByRole("button", { name: "Switch to CONGBDAY (light)" })).toBeVisible();
    });
  });

  test.describe("prefers light", () => {
    test.use({ colorScheme: "light" });
    test("defaults to CONGBDAY when the OS prefers light", async ({ page }) => {
      await page.goto("/en");
      await expect(html(page)).not.toHaveClass(/dark/);
      await expect(page.getByRole("button", { name: "Switch to CONGB812 (dark)" })).toBeVisible();
    });

    test("toggle names the target theme in EN and VI, with a matching tooltip", async ({ page }) => {
      await page.goto("/en");
      const en = page.getByRole("button", { name: "Switch to CONGB812 (dark)" });
      await expect(en).toHaveAttribute("title", "Switch to CONGB812 (dark)");

      await page.goto("/vi");
      const vi = page.getByRole("button", { name: "Chuyển sang CONGB812 (tối)" });
      await expect(vi).toHaveAttribute("title", "Chuyển sang CONGB812 (tối)");
      await vi.click();
      await expect(html(page)).toHaveClass(/dark/);
      await expect(page.getByRole("button", { name: "Chuyển sang CONGBDAY (sáng)" })).toBeVisible();
    });

    test("the choice persists across reloads and overrides the OS preference", async ({ page }) => {
      await page.goto("/en");
      await page.getByRole("button", { name: "Switch to CONGB812 (dark)" }).click();
      await expect(html(page)).toHaveClass(/dark/);

      await page.reload();
      await expect(html(page)).toHaveClass(/dark/);
      await page.getByRole("button", { name: "Switch to CONGBDAY (light)" }).click();
      await expect(html(page)).not.toHaveClass(/dark/);
      await page.reload();
      await expect(html(page)).not.toHaveClass(/dark/);
    });

    test("per-theme footer caption and scroll-progress head", async ({ page }) => {
      await page.goto("/en");
      await expect(page.getByText("Made with music and stars")).toBeVisible();
      await expect(page.getByText("Under the moon, between sunflowers and stars")).toBeHidden();
      const bar = page.getByTestId("scroll-progress");
      await expect(bar.locator("svg")).toHaveCount(2);

      await page.getByRole("button", { name: "Switch to CONGB812 (dark)" }).click();
      await expect(page.getByText("Under the moon, between sunflowers and stars")).toBeAttached();
      await expect(page.getByText("Made with music and stars")).toBeHidden();
    });
  });

  test.describe("motion", () => {
    test.use({ colorScheme: "dark" });

    test("night hero drifts the boat and twinkles stars by default", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.goto("/en");
      const boat = page.locator("#home .boat-drift");
      await expect(boat).toBeVisible();
      expect(await boat.evaluate((el) => getComputedStyle(el).animationName)).toBe("boat-drift");
      expect(await page.locator("#home .star-twinkle").first().evaluate((el) => getComputedStyle(el).animationName)).toBe("star-twinkle");
    });

    test("prefers-reduced-motion freezes the boat and the stars", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/en");
      await expect(page.locator("#home .boat-drift")).toBeVisible();
      expect(await page.locator("#home .boat-drift").evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
      expect(await page.locator("#home .star-twinkle").first().evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
    });
  });
});
