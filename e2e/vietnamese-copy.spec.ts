import { expect, test } from "@playwright/test";

test("the Vietnamese home page reads in Vietnamese", async ({ page }) => {
  await page.goto("/vi");
  const experience = page.locator("#experience");
  await expect(experience).toContainText("tháng 3/2026 – nay");
  await expect(experience).toContainText("tháng 5/2024 – tháng 2/2026");
  await expect(experience.getByText("Lập trình viên Front-End", { exact: true })).toHaveCount(2);
  await expect(page.locator("#skills h2")).toHaveText("Công nghệ sử dụng");
  await expect(page.getByTestId("project-art-chip").first()).toContainText("Kiến trúc hệ thống");
  await expect(page.locator("#projects").getByRole("link", { name: "Mã nguồn" }).first()).toBeAttached();
  await expect(page.getByRole("button", { name: "pahopu — Trang chủ" })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Mở menu" }).click();
  await expect(page.getByRole("dialog").getByRole("button", { name: "Đóng menu" })).toBeVisible();
});

test("Vietnamese article dates are written dd/mm/yyyy", async ({ page }) => {
  await page.goto("/vi/writing");
  await expect(page.getByRole("main").getByText("22/12/2026")).toBeVisible();
});
