import { expect, test } from "@playwright/test";
import { screenReaderTestingWebview as screenReader } from "../src/content/writing/screen-reader-testing-webview";

const html = (page: import("@playwright/test").Page) => page.locator("html");

const ARTICLE = `/writing/${screenReader.slug}`;
const ROUTES = ["en", "vi"].flatMap((l) => [`/${l}`, `/${l}/writing`, `/${l}${ARTICLE}`, `/${l}/does-not-exist`]);

test.describe("theme switch (CONGBDAY light / CONGB812 dark)", () => {
  test.describe("no saved choice, light OS", () => {
    test.use({ colorScheme: "light" });

    for (const path of ROUTES) {
      test(`${path} opens in CONGB812 from the first paint`, async ({ page }) => {
        const errors: string[] = [];
        page.on("pageerror", (e) => errors.push(e.message));
        page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
        // records any moment where page content exists while the light theme is applied
        await page.addInitScript(() => {
          new MutationObserver(() => {
            if (document.querySelector("body nav, body main") && !document.documentElement.classList.contains("dark"))
              (window as unknown as { __light: boolean }).__light = true;
          }).observe(document, { subtree: true, childList: true, attributes: true });
        });
        await page.goto(path);
        await page.waitForLoadState("networkidle");
        await expect(html(page)).toHaveClass(/dark/);
        await expect(html(page)).toHaveCSS("color-scheme", "dark");
        const label = path.startsWith("/vi") ? "Chuyển sang giao diện sáng" : "Switch to CONGBDAY (light)";
        await expect(page.getByRole("button", { name: label })).toBeVisible();
        expect(await page.evaluate(() => (window as unknown as { __light?: boolean }).__light)).toBeUndefined();
        expect(await page.evaluate(() => localStorage.getItem("theme"))).toBeNull();
        expect(errors.filter((e) => /hydrat|#418|#423|#425/i.test(e))).toEqual([]);
      });
    }

    test.describe("without JavaScript", () => {
      test.use({ javaScriptEnabled: false });
      // the server's 404 is an empty shell filled in by the client: only this meta keeps its canvas dark
      test("a 404 does not paint white while it loads", async ({ page }) => {
        const res = await page.goto("/en/does-not-exist");
        expect(res?.status()).toBe(404);
        await expect(page.locator('head meta[name="color-scheme"]')).toHaveAttribute("content", "dark");
      });

      test("the server already sends the night theme", async ({ page }) => {
        await page.goto("/en");
        await expect(html(page)).toHaveClass(/dark/);
        await expect(html(page)).toHaveCSS("color-scheme", "dark");
        await expect(page.locator('head link[rel~="icon"][type="image/svg+xml"]')).toHaveAttribute("href", "/favicon-dark.svg");
      });
    });

    test("toggle names the target theme in EN and VI, with a matching tooltip", async ({ page }) => {
      await page.goto("/en");
      const en = page.getByRole("button", { name: "Switch to CONGBDAY (light)" });
      await expect(en).toHaveAttribute("title", "Switch to CONGBDAY (light)");

      await page.goto("/vi");
      const vi = page.getByRole("button", { name: "Chuyển sang giao diện sáng" });
      await expect(vi).toHaveAttribute("title", "Chuyển sang giao diện sáng");
      await vi.click();
      await expect(html(page)).not.toHaveClass(/dark/);
      await expect(page.getByRole("button", { name: "Chuyển sang giao diện tối" })).toBeVisible();
    });

    test("per-theme footer caption and scroll-progress head", async ({ page }) => {
      await page.goto("/en");
      await expect(page.getByText("Under the moon, between sunflowers and stars")).toBeAttached();
      await expect(page.getByText("Made with music and stars")).toBeHidden();
      await expect(page.getByTestId("scroll-progress").locator("svg")).toHaveCount(2);

      await page.getByRole("button", { name: "Switch to CONGBDAY (light)" }).click();
      await expect(page.getByText("Made with music and stars")).toBeVisible();
      await expect(page.getByText("Under the moon, between sunflowers and stars")).toBeHidden();
    });
  });

  for (const scheme of ["light", "dark"] as const) {
    test.describe(`a CONGBDAY choice (${scheme} OS)`, () => {
      test.use({ colorScheme: scheme });

      test("survives reload, language switch and navigation, and can be switched back", async ({ page }) => {
        await page.goto("/en");
        await page.getByRole("button", { name: "Switch to CONGBDAY (light)" }).click();
        await expect(html(page)).not.toHaveClass(/dark/);

        await page.reload();
        await expect(html(page)).not.toHaveClass(/dark/);
        await page.getByRole("button", { name: "Switch language" }).click();
        await expect(page).toHaveURL(/\/vi$/);
        await expect(page.getByRole("button", { name: "Chuyển sang giao diện tối" })).toBeVisible();
        await expect(html(page)).not.toHaveClass(/dark/);
        for (const path of ROUTES) {
          await page.goto(path);
          await expect(html(page)).not.toHaveClass(/dark/);
        }

        await page.goto("/en");
        await page.getByRole("button", { name: "Switch to CONGB812 (dark)" }).click();
        await page.reload();
        await expect(html(page)).toHaveClass(/dark/);
      });
    });
  }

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
