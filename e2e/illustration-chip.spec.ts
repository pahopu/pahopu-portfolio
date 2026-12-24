import { expect, test, type Page } from "@playwright/test";

type Box = { x: number; y: number; width: number; height: number };
const overlaps = (a: Box, b: Box) =>
  a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;

async function boxes(page: Page, i: number) {
  const card = page.getByTestId("project-card").nth(i);
  const chip = card.getByTestId("project-art-chip");
  const scene = card.getByTestId("project-art-scene");
  const pill = page.getByRole("button", { name: /pahopu's picks/ });
  return { card, chip, scene, pill };
}

for (const width of [1440, 390]) {
  test.describe(`project art label chip @${width}px`, () => {
    test.use({ viewport: { width, height: width === 390 ? 844 : 900 } });

    test("never overlaps the art, and never meets the floating pill when the card bottom is at the viewport bottom", async ({ page }) => {
      await page.goto("/en");
      await page.waitForLoadState("networkidle");
      const count = await page.getByTestId("project-card").count();
      expect(count).toBe(7);
      if (width === 390) await page.getByTestId("projects-more").click();

      for (let i = 0; i < count; i++) {
        const { card, chip, scene, pill } = await boxes(page, i);
        await card.scrollIntoViewIfNeeded();
        const chipBox = (await chip.boundingBox())!;
        const sceneBox = (await scene.boundingBox())!;
        // the scene svg ends above the label band
        expect(sceneBox.y + sceneBox.height, `card ${i}: scene must end above the chip`).toBeLessThanOrEqual(chipBox.y);

        // park the card's bottom edge at the viewport bottom — the worst case for the fixed pill
        await page.evaluate(
          async (idx) => {
            const el = document.querySelectorAll("[data-testid=project-card]")[idx] as HTMLElement;
            const img = el.firstElementChild as HTMLElement;
            const r = img.getBoundingClientRect();
            window.scrollBy({ top: r.bottom - window.innerHeight + 8, behavior: "instant" });
          },
          i,
        );
        await page.waitForTimeout(150);
        const pillBox = (await pill.boundingBox())!;
        const chipNow = (await chip.boundingBox())!;
        expect(overlaps(chipNow, pillBox), `card ${i}: chip vs pill`).toBe(false);
      }
    });
  });
}
