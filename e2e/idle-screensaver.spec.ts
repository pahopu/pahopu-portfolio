import { expect, test, type Page } from "@playwright/test";
import { savedTheme } from "./theme-choice";

// The idle screensaver (src/components/shared/easter-egg.tsx) starts after 13 s with no input at all,
// spawns about one particle per 0.9 s (never more than 10 on screen) and stays quiet while the tab is
// hidden or a dialog / the Spotify panel is open. Time is driven by Playwright's fake clock.
const IDLE_MS = 13_000;
const FX = "[data-idle-fx]";

async function open(page: Page, { reducedMotion = false } = {}) {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: reducedMotion ? "reduce" : "no-preference" });
  await page.route("https://open.spotify.com/**", (route) =>
    route.fulfill({ contentType: "text/html", body: "<!doctype html><title>stub</title>" }),
  );
  await page.goto("/en");
  // EasterEgg is loaded via next/dynamic (no SSR) — wait for it to be on the page, and so for its idle
  // timer to be armed, before advancing the fake clock. A slow runner can be network-idle before that.
  await page.waitForLoadState("networkidle");
  await expect(page.locator("body > [role=status].fixed")).toBeAttached({ timeout: 15_000 });
}

/** The fake clock still ticks in real time: freeze it and start the 13 s wait over, so a slow machine can't add seconds. */
async function freeze(page: Page) {
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 5_000));
  await page.evaluate(() => window.dispatchEvent(new Event("pointerdown")));
}

const particles = (page: Page) => page.locator(FX);

async function setHidden(page: Page, hidden: boolean) {
  await page.evaluate((value) => {
    Object.defineProperty(document, "hidden", { configurable: true, get: () => value });
    document.dispatchEvent(new Event("visibilitychange"));
  }, hidden);
}

test.describe("idle screensaver", () => {
  test.use({ colorScheme: "light", ...savedTheme("light") });

  test("does not spawn when prefers-reduced-motion is set", async ({ page }) => {
    await open(page, { reducedMotion: true });
    await page.clock.runFor(IDLE_MS * 2);
    await expect(particles(page)).toHaveCount(0);
  });

  test("stays quiet until 13 s of idling, then spawns painted paper scraps", async ({ page }) => {
    await open(page);
    await freeze(page);
    await page.clock.runFor(IDLE_MS - 1_000);
    await expect(particles(page)).toHaveCount(0);
    await page.clock.runFor(2_000);
    await expect(particles(page).first()).toHaveAttribute("data-idle-fx", "scrap");
    await expect(particles(page).first()).toHaveCSS("background-image", /day-scraps\.[\w-]+\.webp/);
  });

  test("spawns about one scrap a second and never more than 10 at once", async ({ page }) => {
    await open(page);
    await freeze(page);
    await page.evaluate(() => {
      const w = window as unknown as { __spawned: number };
      w.__spawned = 0;
      new MutationObserver((records) => {
        for (const r of records)
          r.addedNodes.forEach((n) => {
            if (n instanceof HTMLElement && n.hasAttribute("data-idle-fx")) w.__spawned++;
          });
      }).observe(document.body, { childList: true });
    });
    // the first scrap waits for its picture, in real time
    await page.clock.runFor(IDLE_MS);
    await expect(particles(page)).toHaveCount(1);
    await page.clock.runFor(10_000);
    const spawned = await page.evaluate(() => (window as unknown as { __spawned: number }).__spawned);
    expect(spawned).toBeGreaterThanOrEqual(8);
    expect(spawned).toBeLessThanOrEqual(13);

    for (let i = 0; i < 6; i++) {
      await page.clock.runFor(5_000);
      expect(await particles(page).count()).toBeLessThanOrEqual(10);
    }
  });

  test("particles are decorative: aria-hidden, below dialogs and below the navbar", async ({ page }) => {
    await open(page);
    await page.clock.runFor(IDLE_MS + 1_000);
    const scrap = particles(page).first();
    await expect(scrap).toHaveCount(1);
    await expect(scrap).toHaveAttribute("aria-hidden", "true");
    const scrapZ = await scrap.evaluate((el) => Number(getComputedStyle(el).zIndex));
    expect(scrapZ).toBeLessThan(50);

    await page.getByRole("button", { name: "Read Case Study" }).first().click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    const dialogZ = await dialog.evaluate((el) => Number(getComputedStyle(el).zIndex));
    expect(scrapZ).toBeLessThan(dialogZ);
  });

  const inputs: [string, (page: Page) => Promise<unknown>][] = [
    ["mouse move", (page) => page.mouse.move(300, 300, { steps: 2 })],
    ["key press", (page) => page.keyboard.press("Shift")],
    ["wheel", (page) => page.mouse.wheel(0, 120)],
    ["scroll", (page) => page.evaluate(() => window.scrollBy(0, 200))],
  ];
  for (const [name, act] of inputs) {
    test(`${name} stops it and restarts the 13 s wait`, async ({ page }) => {
      await open(page);
      await page.clock.runFor(IDLE_MS + 2_000);
      await expect(particles(page).first()).toHaveCount(1);

      await act(page);
      await page.clock.runFor(6_000); // in-flight particles live at most ~5 s
      await expect(particles(page)).toHaveCount(0);

      await page.clock.runFor(IDLE_MS); // wait elapsed again with no input: it comes back
      await expect(particles(page).first()).toHaveCount(1);
    });
  }

  test.describe("touch", () => {
    test.use({ hasTouch: true });
    test("a tap stops it", async ({ page }) => {
      await open(page);
      await page.clock.runFor(IDLE_MS + 2_000);
      await expect(particles(page).first()).toHaveCount(1);
      await page.touchscreen.tap(200, 400);
      await page.clock.runFor(6_000);
      await expect(particles(page)).toHaveCount(0);
    });
  });

  test("a hidden tab pauses it and the wait starts over when it is visible again", async ({ page }) => {
    await open(page);
    await page.clock.runFor(IDLE_MS + 2_000);
    await expect(particles(page).first()).toHaveCount(1);

    await setHidden(page, true);
    await page.clock.runFor(IDLE_MS * 2);
    await expect(particles(page)).toHaveCount(0);

    await setHidden(page, false);
    await page.clock.runFor(IDLE_MS - 2_000);
    await expect(particles(page)).toHaveCount(0);
    await page.clock.runFor(3_000);
    await expect(particles(page).first()).toHaveCount(1);
  });

  test("an open case-study dialog pauses it", async ({ page }) => {
    await open(page);
    await page.getByRole("button", { name: "Read Case Study" }).first().click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.clock.runFor(IDLE_MS * 2);
    await expect(particles(page)).toHaveCount(0);
  });

  test("an open Spotify panel pauses it", async ({ page }) => {
    await open(page);
    await page.getByRole("button", { name: /pahopu's picks/ }).click();
    await expect(page.locator("[data-player-panel]")).toBeVisible();
    await page.clock.runFor(IDLE_MS * 2);
    await expect(particles(page)).toHaveCount(0);
  });

  test("goes quiet again after the player panel is closed and the page is left alone", async ({ page }) => {
    await open(page);
    const pill = page.getByRole("button", { name: /pahopu's picks/ });
    await pill.click();
    await pill.click();
    await expect(page.locator("[data-player-panel]")).toBeHidden();
    await page.clock.runFor(IDLE_MS + 2_000);
    await expect(particles(page).first()).toHaveCount(1);
  });
});

test.describe("idle screensaver, CONGB812 (dark)", () => {
  test.use({ colorScheme: "dark" });

  test("rises as fireflies in sunflower / pale blue instead of paper scraps, and the painted boat sails", async ({
    page,
  }) => {
    await open(page);
    await page.clock.runFor(IDLE_MS + 3_000);
    const fireflies = particles(page);
    expect(await fireflies.count()).toBeGreaterThan(0);
    await expect(page.locator('[data-idle-fx="scrap"]')).toHaveCount(0);
    await expect(fireflies.first()).toHaveAttribute("data-idle-fx", "firefly");
    await expect(fireflies.first()).toHaveAttribute("aria-hidden", "true");
    await expect(page.locator('[data-easter-fx="boat"]')).toHaveCount(1);
    await expect(page.locator('[data-easter-fx="boat"] img')).toHaveAttribute("src", /\/boat\.[\w-]+\.webp/);
  });

  test("never more than 10 fireflies at once", async ({ page }) => {
    await open(page);
    await page.clock.runFor(IDLE_MS);
    for (let i = 0; i < 8; i++) {
      await page.clock.runFor(4_000);
      expect(await particles(page).count()).toBeLessThanOrEqual(10);
    }
  });

  test("follows the theme at spawn time: switching to light brings the scraps back", async ({ page }) => {
    await open(page);
    await page.getByRole("button", { name: "Switch to CONGBDAY (light)" }).click();
    await expect(page.locator("html")).not.toHaveClass(/dark/);
    await page.clock.runFor(IDLE_MS + 2_000);
    await expect(particles(page).first()).toHaveAttribute("data-idle-fx", "scrap");
    await expect(page.locator('[data-idle-fx="firefly"]')).toHaveCount(0);
  });

  test("reduced motion: no fireflies and no boat", async ({ page }) => {
    await open(page, { reducedMotion: true });
    await page.clock.runFor(IDLE_MS * 2);
    await expect(particles(page)).toHaveCount(0);
    await expect(page.locator('[data-easter-fx="boat"]')).toHaveCount(0);
  });
});
