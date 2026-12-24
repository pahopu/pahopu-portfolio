import { expect, test } from "@playwright/test";

const ACADEMIC = ["image-lens", "mario"];
const LABELS = {
  en: { more: "Show more", less: "Show less" },
  vi: { more: "Xem thêm", less: "Thu gọn" },
} as const;

for (const locale of ["en", "vi"] as const) {
  test(`mobile collapses the academic projects and the keyboard reveals and hides them (${locale})`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/${locale}`);
    await page.waitForLoadState("networkidle");
    const card = (id: string) => page.locator(`[data-testid="project-card"][data-project-id="${id}"]`);
    const toggle = page.getByTestId("projects-more");

    await expect(toggle).toHaveAccessibleName(LABELS[locale].more);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    for (const id of ACADEMIC) await expect(card(id)).toBeHidden();
    await expect(card("portfolio")).toBeVisible();

    await toggle.focus();
    await page.keyboard.press("Enter");
    await expect(toggle).toHaveAccessibleName(LABELS[locale].less);
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    for (const id of ACADEMIC) {
      await expect(card(id)).toBeVisible();
      // revealed by the click itself, not left transparent until a scroll
      await expect(card(id)).toHaveCSS("opacity", "1");
      await expect(card(id).locator('a[href^="https://github.com/pahopu/"]')).toBeVisible();
    }
    await page.keyboard.press("Tab");
    await expect(card("image-lens").locator(":focus")).toHaveCount(1);
    await card("mario").locator("[data-slot=card-footer] button").click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();

    await toggle.focus();
    await page.keyboard.press("Space");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    for (const id of ACADEMIC) await expect(card(id)).toBeHidden();
  });
}

test("tablet and desktop show every project and no toggle", async ({ page }) => {
  for (const width of [768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/en");
    await expect(page.getByTestId("projects-more")).toBeHidden();
    for (const id of ACADEMIC) await expect(page.locator(`[data-project-id="${id}"]`)).toBeVisible();
  }
});

test("the collapsed cards are in the server-rendered HTML", async ({ request }) => {
  const html = await (await request.get("/en")).text();
  for (const id of ACADEMIC) expect(html).toContain(`data-project-id="${id}"`);
});
