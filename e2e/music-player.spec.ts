import { expect, test, type Page } from "@playwright/test";
import { savedTheme } from "./theme-choice";

const LIGHT_TRACK = "1h2fJJlJdUBmixEhxkYEJW"; // Nhớ Em 8 Lần — CONGBDAY EP
const DARK_TRACK = "7MZgcR3LP4pXhgDEA3yXOt"; // mặt trăng và hoa hướng dương — CONGB812 EP

// Never hit the real Spotify from tests; record what would have been requested.
async function stubSpotify(page: Page) {
  const requests: string[] = [];
  await page.route("https://open.spotify.com/**", (route) => {
    requests.push(route.request().url());
    return route.fulfill({ contentType: "text/html", body: "<!doctype html><title>stub</title>" });
  });
  return requests;
}

const pill = (page: Page) => page.getByRole("button", { name: /pahopu's picks/ });

test.describe("Spotify embed launcher", () => {
  test.use(savedTheme("light"));

  test("loads nothing from Spotify until the pill is clicked", async ({ page }) => {
    const requests = await stubSpotify(page);
    await page.goto("/en");
    await page.waitForLoadState("networkidle");
    await expect(pill(page)).toBeVisible();
    await expect(page.locator("iframe")).toHaveCount(0);
    expect(requests).toHaveLength(0);
  });

  test("click embeds the light theme's track without autoplay", async ({ page }) => {
    const requests = await stubSpotify(page);
    await page.goto("/en");
    await pill(page).click();

    const frame = page.locator("iframe");
    await expect(frame).toHaveCount(1);
    await expect(frame).toHaveAttribute("src", `https://open.spotify.com/embed/track/${LIGHT_TRACK}`);
    await expect(frame).toHaveAttribute("title", "Spotify player: Nhớ Em 8 Lần");
    expect(await frame.getAttribute("allow")).not.toMatch(/autoplay/);
    expect(await frame.getAttribute("src")).not.toMatch(/autoplay/);
    await expect.poll(() => requests.length).toBeGreaterThan(0);
    expect(requests.every((url) => url.startsWith("https://open.spotify.com/embed/track/"))).toBe(true);
  });

  test("credit line links to the Spotify track in a new tab", async ({ page }) => {
    await stubSpotify(page);
    await page.goto("/en");
    await pill(page).click();
    const credit = page.getByRole("link", { name: /Listen on Spotify/ });
    await expect(credit).toHaveAttribute("href", `https://open.spotify.com/track/${LIGHT_TRACK}`);
    await expect(credit).toHaveAttribute("target", "_blank");
    expect(await credit.getAttribute("rel")).toContain("noopener");
  });

  test.describe("dark theme", () => {
    test.use(savedTheme("dark"));
    test("plays the CONGB812 track", async ({ page }) => {
      await stubSpotify(page);
      await page.goto("/en");
      await pill(page).click();
      await expect(page.locator("iframe")).toHaveAttribute("src", `https://open.spotify.com/embed/track/${DARK_TRACK}?theme=0`);
      await expect(page.locator("iframe")).toHaveAttribute("title", /mặt trăng và hoa hướng dương/);
    });
  });

  test("switching theme while open swaps to the other track (still no autoplay)", async ({ page }) => {
    await stubSpotify(page);
    await page.goto("/en");
    await pill(page).click();
    await expect(page.locator("iframe")).toHaveAttribute("src", new RegExp(LIGHT_TRACK));

    await page.getByRole("button", { name: "Switch to CONGB812 (dark)" }).click();
    await expect(page.locator("iframe")).toHaveAttribute("src", new RegExp(DARK_TRACK));
    expect(await page.locator("iframe").getAttribute("src")).not.toMatch(/autoplay/);
    await expect(page.getByRole("link", { name: /Listen on Spotify/ })).toHaveAttribute("href", new RegExp(DARK_TRACK));

    await page.getByRole("button", { name: "Switch to CONGBDAY (light)" }).click();
    await expect(page.locator("iframe")).toHaveAttribute("src", new RegExp(LIGHT_TRACK));
  });

  test("keyboard: opens from the pill, Escape closes it and returns focus", async ({ page }) => {
    await stubSpotify(page);
    await page.goto("/en");
    await pill(page).focus();
    await page.keyboard.press("Enter");
    await expect(pill(page)).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByRole("region", { name: /pahopu's picks/ })).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(pill(page)).toHaveAttribute("aria-expanded", "false");
    await expect(page.getByRole("region", { name: /pahopu's picks/ })).toBeHidden();
    await expect(pill(page)).toBeFocused();
  });

  test("close button dismisses the panel", async ({ page }) => {
    await stubSpotify(page);
    await page.goto("/en");
    await pill(page).click();
    await page.getByRole("button", { name: "Close player" }).click();
    await expect(page.getByRole("region", { name: /pahopu's picks/ })).toBeHidden();
  });

  test("no audio files ship with the site and CSP only frames Spotify", async ({ page, request }) => {
    const res = await request.get("/music/congbday.mp3");
    expect(res.status()).toBe(404);

    const home = await request.get("/en");
    const csp = home.headers()["content-security-policy"];
    expect(csp).toContain("frame-src https://open.spotify.com;");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).not.toContain("media-src");

    await page.goto("/en");
    await expect(page.locator("audio")).toHaveCount(0);
  });
});

test.describe("Spotify embed loading state", () => {
  test.use(savedTheme("light"));

  const stallSpotify = (page: Page) => page.route("https://open.spotify.com/**", () => { /* never answers */ });

  test("shows a polite 'Loading player' skeleton until the iframe loads, then removes it", async ({ page }) => {
    let release: () => void = () => {};
    const gate = new Promise<void>((resolve) => { release = resolve; });
    await page.route("https://open.spotify.com/**", async (route) => {
      await gate;
      await route.fulfill({ contentType: "text/html", body: "<!doctype html><title>stub</title>" });
    });
    await page.goto("/en");
    await pill(page).click();

    const panel = page.getByRole("region", { name: /pahopu's picks/ });
    const skeleton = page.getByTestId("player-skeleton");
    await expect(skeleton).toBeVisible();
    await expect(skeleton).toContainText("Loading player");
    await expect(panel.locator("[aria-busy=true]")).toHaveCount(1);
    await expect(panel.locator("[aria-live=polite]")).toHaveCount(1);
    // the placeholder reserves the embed's exact height, so nothing shifts when it goes away
    const before = await panel.evaluate((el) => (el as HTMLElement).offsetHeight); // layout height (ignores the open zoom animation)

    release();
    await expect(skeleton).toBeHidden();
    await expect(panel.locator("[aria-busy=true]")).toHaveCount(0);
    expect(await panel.evaluate((el) => (el as HTMLElement).offsetHeight)).toBe(before);
  });

  test("falls back to an 'Open in Spotify' link when the embed never loads", async ({ page }) => {
    await page.clock.install();
    await stallSpotify(page);
    await page.goto("/en");
    await pill(page).click();
    await expect(page.getByTestId("player-skeleton")).toBeVisible();

    await page.clock.runFor(8500);
    const fallback = page.getByTestId("player-fallback");
    await expect(fallback).toBeVisible();
    await expect(page.getByTestId("player-skeleton")).toBeHidden();
    const link = fallback.getByRole("link", { name: /Open in Spotify/ });
    await expect(link).toHaveAttribute("href", `https://open.spotify.com/track/${LIGHT_TRACK}`);
    await expect(link).toHaveAttribute("target", "_blank");
  });

  test("the fallback is localized in Vietnamese", async ({ page }) => {
    await page.clock.install();
    await stallSpotify(page);
    await page.goto("/vi");
    await page.getByRole("button", { name: /nhạc của pahopu/ }).click();
    await expect(page.getByTestId("player-skeleton")).toContainText("Đang tải trình phát");
    await page.clock.runFor(8500);
    await expect(page.getByTestId("player-fallback").getByRole("link", { name: /Mở trong Spotify/ })).toBeVisible();
  });

  test.describe("reduced motion", () => {
    test.use({ contextOptions: { reducedMotion: "reduce" } });
    test("the skeleton does not animate", async ({ page }) => {
      await stallSpotify(page);
      await page.goto("/en");
      await pill(page).click();
      const skeleton = page.getByTestId("player-skeleton");
      await expect(skeleton).toBeVisible();
      expect(await skeleton.evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
      expect(await skeleton.locator("svg").evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
    });
  });
});
