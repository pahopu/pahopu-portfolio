import { expect, test } from "@playwright/test";
import { savedTheme } from "./theme-choice";

// The 404 page borrows the heroes' pictures (Next names the files <name>.<hash>.webp).
const ART = /\/([\w-]+?)\.[\w-]+\.webp/;

for (const [theme, pictures] of [["dark", ["boat"]], ["light", ["day-patch", "day-plane"]]] as const) {
  test.describe(`404 page (${theme})`, () => {
    test.use(savedTheme(theme));
    test("shows its own hero's painted art and loads no other picture", async ({ page }) => {
      const loaded = new Set<string>();
      page.on("request", (r) => {
        const name = r.url().match(ART)?.[1];
        if (name) loaded.add(name);
      });
      await page.goto("/vi/does-not-exist");
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const art = page.locator("main img:visible");
      await expect(art).toHaveCount(pictures.length);
      for (const img of await art.all()) await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(0);
      await page.waitForLoadState("networkidle");
      expect([...loaded].sort()).toEqual([...pictures]);
    });
  });
}
