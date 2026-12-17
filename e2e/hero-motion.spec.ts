import { expect, test } from "@playwright/test";

// The hero's gyroscope parallax must never prompt for sensor permission (iOS 13+ gates it behind
// requestPermission). Where no permission is needed it still works; where it is needed it stays off.
test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

test("a tap on the hero never calls requestPermission", async ({ page }) => {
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
  await page.goto("/en");
  await page.waitForLoadState("networkidle");
  await page.touchscreen.tap(195, 300);
  await page.touchscreen.tap(195, 500);
  expect(await page.evaluate(() => (window as unknown as { __permissionCalls: number }).__permissionCalls)).toBe(0);
});

test("without a permission gate, tilting still drifts the sky layer", async ({ page }) => {
  await page.goto("/en");
  await page.waitForLoadState("networkidle");
  const sky = page.locator("#home > div").first();
  await page.evaluate(() =>
    window.dispatchEvent(new DeviceOrientationEvent("deviceorientation", { beta: 70, gamma: 50 })),
  );
  await expect.poll(() => sky.evaluate((el) => (el as HTMLElement).style.transform)).toMatch(/translate\(/);
});

const tilt = (page: import("@playwright/test").Page) =>
  page.evaluate(() =>
    window.dispatchEvent(new DeviceOrientationEvent("deviceorientation", { beta: 70, gamma: 50 })),
  );
const skyTransform = (page: import("@playwright/test").Page) =>
  page.locator("#home > div").first().evaluate((el) => (el as HTMLElement).style.transform);

test("prefers-reduced-motion: tilting does not move the sky", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  await page.waitForLoadState("networkidle");
  await tilt(page);
  await page.waitForTimeout(300);
  expect(await skyTransform(page)).toBe("");
});

test("reacts when the setting changes: drift stops and re-centres, then resumes", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/en");
  await page.waitForLoadState("networkidle");
  await tilt(page);
  await expect.poll(() => skyTransform(page)).toMatch(/translate\(/);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => skyTransform(page)).toBe("");
  await tilt(page);
  await page.waitForTimeout(300);
  expect(await skyTransform(page)).toBe("");

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(async () => {
    await tilt(page);
    return skyTransform(page);
  }).toMatch(/translate\(/);
});
