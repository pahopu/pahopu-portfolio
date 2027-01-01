import { expect, test, type Page } from "@playwright/test";
import { savedTheme } from "./theme-choice";

// Typing sequences, Konami, the toast, reduced motion and the logo click (no permission prompts).
const status = (page: Page) => page.getByRole("status");
const isDark = (page: Page) => page.locator("html").evaluate((el) => el.classList.contains("dark"));

async function open(page: Page, path = "/en") {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  // the EasterEgg chunk loads lazily; its live region exists once it is mounted
  await expect(status(page)).toBeAttached();
}

async function konami(page: Page) {
  for (const key of ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"])
    await page.keyboard.press(key);
}

test.describe("typing sequences", () => {
  test.use({ colorScheme: "light", ...savedTheme("light"), contextOptions: { reducedMotion: "no-preference" } });

  test('"congb812" switches to dark, shows the toast, a shooting star and a boat', async ({ page }) => {
    await open(page);
    expect(await isDark(page)).toBe(false);
    await page.keyboard.type("congb812");
    await expect.poll(() => isDark(page)).toBe(true);
    await expect(status(page)).toHaveText("CONGB812 mode activated!");
    await expect(page.locator('[data-easter-fx="shooting-star"]')).toHaveAttribute("aria-hidden", "true");
    await expect(page.locator('[data-easter-fx="boat"]')).toHaveCount(1);
  });

  test("the painted boat loads only when it is wanted, and is whole by the time it shows", async ({ page }) => {
    const loaded: string[] = [];
    page.on("request", (r) => /\/boat\.[\w-]+\.webp/.test(r.url()) && loaded.push(r.url()));
    let release = () => {};
    const gate = new Promise<void>((resolve) => { release = resolve; });
    await page.route(/\/boat\.[\w-]+\.webp/, async (route) => {
      await gate;
      await route.continue();
    });
    await open(page);
    expect(loaded).toEqual([]);

    // while it loads, the toast keeps its star and no boat sails
    await page.keyboard.type("congb812");
    await expect(status(page).locator("svg")).toHaveCount(1);
    await expect.poll(() => loaded.length).toBeGreaterThan(0);
    await expect(page.locator('[data-easter-fx="boat"]')).toHaveCount(0);

    release();
    for (const boat of [status(page).locator("img"), page.locator('[data-easter-fx="boat"] img')]) {
      await expect(boat).toHaveCount(1);
      expect(await boat.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(0);
    }
  });

  test("the toast is announced politely, English-only on /en and Vietnamese-only on /vi", async ({ page }) => {
    await open(page, "/en");
    await expect(status(page)).toHaveAttribute("aria-live", "polite");
    await page.keyboard.type("congbday");
    await expect(status(page)).toHaveText("CONGBDAY mode activated!");
    await expect(status(page)).not.toContainText("Chế độ");
    await expect(status(page)).not.toContainText("/");

    await open(page, "/vi");
    await page.keyboard.type("congb812");
    await expect(status(page)).toHaveText("Chế độ CONGB812 đã mở!");
    await expect(status(page)).not.toContainText("activated");
  });

  test("the toast has an inline SVG icon, no emoji, and goes away after 6 s", async ({ page }) => {
    await page.clock.install();
    await open(page);
    await page.keyboard.type("congbday");
    await expect(status(page)).toHaveText("CONGBDAY mode activated!");
    await expect(status(page).locator("svg[aria-hidden='true']")).toHaveCount(1);
    expect(await status(page).innerText()).not.toMatch(/\p{Extended_Pictographic}/u);
    await page.clock.runFor(6_500);
    await expect(status(page)).toHaveText("");
  });

  test("Konami code still works and shows its own toast", async ({ page }) => {
    await open(page);
    await konami(page);
    await expect(status(page)).toHaveText("You found the secret!");
  });

  test("Konami step indicator in the footer still lights up", async ({ page }) => {
    await open(page);
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("ArrowUp");
    const lit = page.locator("footer [aria-hidden] > span.bg-primary\\/15");
    await expect(lit).toHaveCount(2);
  });

  test("keys typed into a form field do not trigger anything", async ({ page }) => {
    await open(page);
    const field = page.locator('#contact input[name="user_name"]');
    await field.scrollIntoViewIfNeeded();
    await field.click();
    await page.keyboard.type("congb812");
    await expect(status(page)).toHaveText("");
    expect(await isDark(page)).toBe(false);
  });
});

test.describe("typing sequences from the default theme", () => {
  test.use({ colorScheme: "light", contextOptions: { reducedMotion: "no-preference" } });

  test('"congbday" switches to light and shows the CONGBDAY toast', async ({ page }) => {
    await open(page);
    expect(await isDark(page)).toBe(true);
    await page.keyboard.type("congbday");
    await expect.poll(() => isDark(page)).toBe(false);
    await expect(status(page)).toHaveText("CONGBDAY mode activated!");
    // light keeps the playful confetti: no dark-only effects
    await expect(page.locator('[data-easter-fx="shooting-star"]')).toHaveCount(0);
    await expect(page.locator('[data-easter-fx="boat"]')).toHaveCount(0);
  });
});

test.describe("reduced motion", () => {
  test.use({ colorScheme: "light", ...savedTheme("light"), contextOptions: { reducedMotion: "reduce" } });

  test("typing still switches theme and shows the toast, but no confetti, shooting star or boat", async ({ page }) => {
    await open(page);
    await page.keyboard.type("congb812");
    await expect.poll(() => isDark(page)).toBe(true);
    await expect(status(page)).toHaveText("CONGB812 mode activated!");
    await page.waitForTimeout(500);
    await expect(page.locator("canvas")).toHaveCount(0);
    await expect(page.locator("[data-easter-fx]")).toHaveCount(0);
  });

  test("the toast does not animate", async ({ page }) => {
    await open(page);
    await page.keyboard.type("congbday");
    const toast = status(page).locator("> div");
    await expect(toast).toBeVisible();
    expect(await toast.evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
  });
});

test.describe("confetti without reduced motion", () => {
  test.use({ colorScheme: "light", ...savedTheme("light"), contextOptions: { reducedMotion: "no-preference" } });

  /** How many pixels the confetti layer has drawn. A canvas that is there but blank counts as 0. */
  const paintedPixels = (page: Page) =>
    page.evaluate(() => {
      const layer = document.querySelector("canvas");
      if (!layer?.width || !layer.height) return 0;
      const copy = document.createElement("canvas");
      copy.width = layer.width;
      copy.height = layer.height;
      const context = copy.getContext("2d")!;
      context.drawImage(layer, 0, 0);
      return context.getImageData(0, 0, copy.width, copy.height).data.filter((v, i) => i % 4 === 3 && v > 0).length;
    });

  for (const word of ["congbday", "congb812"]) {
    test(`"${word}" draws confetti under the site's security headers, then takes the layer away`, async ({ page }) => {
      const blocked: string[] = [];
      page.on("console", (m) => m.text().includes("Content Security Policy") && blocked.push(m.text()));
      const response = await page.goto("/en");
      const csp = response?.headers()["content-security-policy"];
      expect(csp).toContain("script-src 'self' 'unsafe-inline';");
      expect(csp).not.toMatch(/blob:|worker-src/);
      await page.waitForLoadState("networkidle");
      await expect(status(page)).toBeAttached();

      await page.keyboard.type(word);
      await expect.poll(() => paintedPixels(page), { intervals: [100] }).toBeGreaterThan(500);
      await expect(page.locator("canvas")).toHaveCount(0, { timeout: 15_000 });
      expect(blocked).toEqual([]);
    });
  }
});

test.describe("logo click", () => {
  test("never asks for motion or orientation permission, and still bursts stars", async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __permissionCalls: number };
      w.__permissionCalls = 0;
      for (const name of ["DeviceMotionEvent", "DeviceOrientationEvent"]) {
        const probe = function () {} as unknown as { requestPermission: () => Promise<string> };
        probe.requestPermission = async () => {
          w.__permissionCalls++;
          return "granted";
        };
        Object.defineProperty(window, name, { configurable: true, value: probe });
      }
    });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await open(page);
    await page.getByRole("button", { name: "pahopu — Home" }).click();
    await expect
      .poll(() => page.locator("body > span[aria-hidden='true']", { hasText: "★" }).count())
      .toBeGreaterThan(5);
    expect(await page.evaluate(() => (window as unknown as { __permissionCalls: number }).__permissionCalls)).toBe(0);
  });

  test("decorative stars take no pointer events", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await open(page);
    await page.mouse.move(100, 100);
    await page.mouse.move(220, 200, { steps: 8 });
    const star = page.locator("body > span", { hasText: "★" }).first();
    await expect(star).toBeAttached();
    expect(await star.evaluate((el) => getComputedStyle(el).pointerEvents)).toBe("none");
    await expect(star).toHaveAttribute("aria-hidden", "true");
  });
});
