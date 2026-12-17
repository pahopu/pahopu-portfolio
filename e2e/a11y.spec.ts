import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

// Hero content fades/springs in (Framer Motion) — audit only once it has settled, otherwise axe
// samples half-transparent text.
async function settle(page: Page) {
  await expect
    .poll(() =>
      page.evaluate(() =>
        Math.min(
          ...[...document.querySelectorAll("#home h1, #home p, #home a, #home button")].map((el) => {
            let o = 1;
            for (let n: Element | null = el; n; n = n.parentElement) o *= Number(getComputedStyle(n).opacity);
            return o;
          }),
        ),
      ),
    )
    .toBeGreaterThan(0.999);
}

async function audit(page: Page) {
  await settle(page);
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(
    violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`),
  ).toEqual([]);
}

for (const scheme of ["light", "dark"] as const) {
  test.describe(`axe (${scheme})`, () => {
    test.use({ colorScheme: scheme, contextOptions: { reducedMotion: "reduce" } });

    for (const path of ["/en", "/vi"]) {
      test(`${path} has no WCAG A/AA violations, incl. contrast`, async ({ page }) => {
        await page.route("https://open.spotify.com/**", (route) =>
          route.fulfill({ contentType: "text/html", body: "<!doctype html><title>stub</title>" }),
        );
        await page.goto(path);
        await page.waitForLoadState("networkidle");
        await audit(page);

        // …and again with the player panel open
        await page.getByRole("button", { name: /pahopu's picks|nhạc của pahopu/ }).click();
        await audit(page);
      });
    }

    test("player loading skeleton and timeout fallback have no violations", async ({ page }) => {
      await page.clock.install();
      await page.route("https://open.spotify.com/**", () => { /* never answers */ });
      await page.goto("/en");
      await page.getByRole("button", { name: /pahopu's picks/ }).click();
      await expect(page.getByTestId("player-skeleton")).toBeVisible();
      await audit(page);
      await page.clock.runFor(8500);
      await expect(page.getByTestId("player-fallback")).toBeVisible();
      await audit(page);
    });

    test("themed 404 has no violations", async ({ page }) => {
      const res = await page.goto("/en/does-not-exist");
      expect(res?.status()).toBe(404);
      await expect(page.getByRole("heading", { level: 1, name: "Lost in the stars" })).toBeVisible();
      await page.waitForLoadState("networkidle");
      await audit(page);
    });
  });
}
