import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];
const IDS = ["erp", "carelink", "uv-portal", "uni-voice", "image-lens", "mario"];
const OPEN_LABEL = { en: "Read Case Study", vi: "Xem chi tiết" } as const;
type Locale = keyof typeof OPEN_LABEL;

async function load(page: Page, locale: Locale) {
  await page.goto(`/${locale}`);
  await page.waitForLoadState("networkidle");
}

async function openCaseStudy(page: Page, locale: Locale, id: string) {
  const card = page.locator(`[data-testid="project-card"][data-project-id="${id}"]`);
  await card.scrollIntoViewIfNeeded();
  await card.getByRole("button", { name: OPEN_LABEL[locale] }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  return dialog;
}

const subtitleOf = async (dialog: Locator) => {
  const id = await dialog.getAttribute("aria-describedby");
  return (await dialog.locator(`[id="${id}"]`).textContent())?.trim() ?? "";
};

test.describe("case study dialog (desktop)", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("every project has its own one-line subtitle built from role, period and stack", async ({ page }) => {
    await load(page, "en");
    const seen = new Map<string, string>();
    for (const id of IDS) {
      const dialog = await openCaseStudy(page, "en", id);
      const subtitle = await subtitleOf(dialog);
      expect(subtitle, id).not.toContain("Deep dive");
      seen.set(id, subtitle);
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
    }
    expect(new Set(seen.values()).size).toBe(IDS.length);
    expect(seen.get("erp")).toBe("Front-End Developer · May 2024 – Feb 2026 · Vue 3, Quasar, TypeScript");
    expect(seen.get("carelink")).toContain("Front-End Developer · Mar 2026 – present");
    expect(seen.get("image-lens")).toContain("Academic team project · 2023");
    expect(seen.get("mario")).toContain("Solo academic project · 2023");
  });

  test("info strip shows role, period, status and stack; team only where known", async ({ page }) => {
    await load(page, "en");
    const expectations: Record<string, { has: string[]; hasNot?: string[] }> = {
      erp: { has: ["Role", "Front-End Developer", "May 2024 – Feb 2026", "Private project", "Vue 3", "Quasar"], hasNot: ["Team"] },
      "uv-portal": { has: ["Not yet released", "Mar 2026 – present"], hasNot: ["Team"] },
      "image-lens": { has: ["Team of 4", "2023", "Academic", "Python"], hasNot: ["Role"] },
      mario: { has: ["Solo", "2023", "Academic", "DirectX 10"], hasNot: ["Role"] },
    };
    for (const [id, { has, hasNot = [] }] of Object.entries(expectations)) {
      const dialog = await openCaseStudy(page, "en", id);
      const strip = dialog.getByTestId("case-study-info");
      await expect(strip).toBeVisible();
      for (const text of has) await expect(strip, `${id}: ${text}`).toContainText(text);
      for (const text of hasNot) await expect(strip.locator("dt", { hasText: new RegExp(`^${text}$`) }), `${id}: no ${text}`).toHaveCount(0);
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
    }
  });

  test("previous/next swap the content without closing; wraps around; Escape still closes", async ({ page }) => {
    await load(page, "en");
    const dialog = await openCaseStudy(page, "en", "erp");
    const title = dialog.getByRole("heading", { level: 2 });
    await expect(title).toContainText("DIVA ERP");

    const next = dialog.getByRole("button", { name: /^Next project / });
    await expect(next).toContainText("CareLink");
    await next.click();
    await expect(dialog).toBeVisible();
    await expect(title).toContainText("CareLink");
    expect(await subtitleOf(dialog)).toContain("Vuetify 3");
    // tab state resets to the overview
    await expect(dialog.getByRole("tab", { name: "Overview" })).toHaveAttribute("aria-selected", "true");

    await dialog.getByRole("button", { name: /^Previous project / }).click();
    await expect(title).toContainText("DIVA ERP");

    // first -> previous wraps to the last project
    await dialog.getByRole("button", { name: /^Previous project / }).click();
    await expect(title).toContainText("Super Mario Bros 3");

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    // reopening another card starts at that card's own project
    const again = await openCaseStudy(page, "en", "carelink");
    await expect(again.getByRole("heading", { level: 2 })).toContainText("CareLink");
  });

  test("View code only where a repository exists", async ({ page }) => {
    await load(page, "en");
    for (const id of IDS) {
      const dialog = await openCaseStudy(page, "en", id);
      const link = dialog.getByRole("link", { name: "View code" });
      if (id === "image-lens" || id === "mario") {
        await expect(link, id).toHaveAttribute("href", /^https:\/\/github\.com\/pahopu\//);
        await expect(link).toHaveAttribute("target", "_blank");
      } else {
        await expect(link, id).toHaveCount(0);
      }
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
    }
  });

  test("Contact me closes the dialog and scrolls to the contact section", async ({ page }) => {
    await load(page, "en");
    const dialog = await openCaseStudy(page, "en", "erp");
    await dialog.getByRole("button", { name: "Contact me" }).click();
    await expect(dialog).toBeHidden();
    await expect
      .poll(() => page.locator("#contact").evaluate((el) => Math.round(el.getBoundingClientRect().top)), { timeout: 8000 })
      .toBeLessThan(120);
    expect(await page.locator("#contact").evaluate((el) => el.getBoundingClientRect().top)).toBeGreaterThanOrEqual(-5);
  });

  test("focus lands on the dialog title; headings go h2 > h3 > h4; tabs work with the keyboard", async ({ page }) => {
    await load(page, "en");
    const dialog = await openCaseStudy(page, "en", "erp");
    await expect(dialog.getByRole("heading", { level: 2 })).toBeFocused();
    await expect(dialog.getByRole("heading", { level: 3 }).first()).toBeVisible();
    expect(await dialog.getByRole("heading", { level: 4 }).count()).toBe(0);

    await dialog.getByRole("tab", { name: "Overview" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(dialog.getByRole("tab", { name: "Admin Portal" })).toHaveAttribute("aria-selected", "true");
    await expect(dialog.getByRole("heading", { level: 3, name: "Admin Portal" })).toBeVisible();
    for (const label of ["Context", "What I did", "Result"]) {
      await expect(dialog.getByRole("heading", { level: 4, name: label, exact: true })).toBeVisible();
    }
    await expect(dialog).not.toContainText("Context:");
    await expect(dialog).not.toContainText("Key Implementations");
    await expect(dialog).not.toContainText("“");
    await expect(dialog).not.toContainText('"');
  });

  test("dialog fits its content: no dead area below the overview, never taller than 90vh", async ({ page }) => {
    await load(page, "en");
    for (const id of IDS) {
      const dialog = await openCaseStudy(page, "en", id);
      await page.waitForTimeout(500); // open animation
      const m = await dialog.evaluate((el) => {
        const panel = el.querySelector<HTMLElement>('[role="tabpanel"]')!;
        const scroller = panel.parentElement!;
        return {
          dialogH: el.getBoundingClientRect().height,
          slack: scroller.getBoundingClientRect().bottom - panel.getBoundingClientRect().bottom,
          overflowing: scroller.scrollHeight > scroller.clientHeight + 1,
        };
      });
      expect(m.dialogH, id).toBeLessThanOrEqual(900 * 0.9 + 1);
      if (!m.overflowing) expect(m.slack, `${id} dead space`).toBeLessThanOrEqual(40);
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
    }
  });
});

test.describe("case study dialog (mobile sheet)", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("full-screen sheet keeps a 44px tab strip that hints at more tabs, and a bottom Close", async ({ page }) => {
    await load(page, "en");
    const dialog = await openCaseStudy(page, "en", "erp");
    const box = (await dialog.boundingBox())!;
    expect(Math.round(box.height)).toBe(844);

    const list = dialog.getByRole("tablist");
    const m = await list.evaluate((el) => ({
      overflow: el.scrollWidth > el.clientWidth,
      mask: getComputedStyle(el).maskImage || getComputedStyle(el).webkitMaskImage,
      snap: getComputedStyle(el).scrollSnapType,
    }));
    expect(m.overflow).toBe(true);
    expect(m.mask).not.toBe("none");
    expect(m.snap).toContain("x");
    for (const tab of await list.getByRole("tab").all()) {
      expect(Math.round((await tab.boundingBox())!.height)).toBeGreaterThanOrEqual(44);
    }

    // scrolling to the end reveals the last tab and moves the fade to the other edge
    await list.evaluate((el) => (el.scrollLeft = el.scrollWidth));
    await expect(list.getByRole("tab").last()).toBeInViewport();

    const close = dialog.getByRole("button", { name: "Close" });
    await expect(close).toBeVisible();
    expect(Math.round((await close.boundingBox())!.height)).toBeGreaterThanOrEqual(44);
    await close.click();
    await expect(dialog).toBeHidden();
  });

  test("Escape closes the sheet", async ({ page }) => {
    await load(page, "en");
    const dialog = await openCaseStudy(page, "en", "erp");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("Contact me scrolls to the contact section from the sheet", async ({ page }) => {
    await load(page, "en");
    const dialog = await openCaseStudy(page, "en", "carelink");
    await dialog.getByRole("button", { name: "Contact me" }).click();
    await expect(dialog).toBeHidden();
    await expect
      .poll(() => page.locator("#contact").evaluate((el) => Math.round(el.getBoundingClientRect().top)), { timeout: 8000 })
      .toBeLessThan(120);
  });

  test("next project works in the sheet", async ({ page }) => {
    await load(page, "en");
    const dialog = await openCaseStudy(page, "en", "erp");
    await dialog.getByRole("button", { name: /^Next project / }).click();
    await expect(dialog.getByRole("heading", { level: 2 })).toContainText("CareLink");
  });
});

test.describe("case study dialog (Vietnamese)", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("labels, subtitle and actions are translated", async ({ page }) => {
    await load(page, "vi");
    const dialog = await openCaseStudy(page, "vi", "erp");
    expect(await subtitleOf(dialog)).toMatch(/^Lập trình viên Front-End · .*2024.*2026 · Vue 3, Quasar, TypeScript$/);
    const strip = dialog.getByTestId("case-study-info");
    for (const text of ["Vai trò", "Thời gian", "Trạng thái", "Dự án riêng tư", "Công nghệ chính"]) {
      await expect(strip).toContainText(text);
    }
    await expect(dialog.getByRole("tab", { name: "Tổng quan" })).toBeVisible();
    await expect(dialog.getByRole("heading", { level: 3, name: "Thách thức" })).toBeVisible();
    await dialog.getByRole("tab").nth(1).click();
    for (const label of ["Bối cảnh", "Tôi đã làm", "Kết quả"]) {
      await expect(dialog.getByRole("heading", { level: 4, name: label, exact: true })).toBeVisible();
    }
    await expect(dialog.getByRole("button", { name: "Liên hệ với tôi" })).toBeVisible();
    await expect(dialog.getByRole("button", { name: /^Dự án tiếp theo / })).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Đóng" })).toBeVisible();
    await expect(dialog).not.toContainText("Context");

    // academic project in VI: code link + team label
    await page.keyboard.press("Escape");
    const mario = await openCaseStudy(page, "vi", "image-lens");
    await expect(mario.getByRole("link", { name: "Xem code" })).toBeVisible();
    await expect(mario.getByTestId("case-study-info")).toContainText("Nhóm 4 người");
  });
});

for (const scheme of ["light", "dark"] as const) {
  for (const locale of ["en", "vi"] as const) {
    for (const [width, height] of [[1440, 900], [390, 844]]) {
      test.describe(`axe: open case study (${scheme}, ${locale}, ${width}px)`, () => {
        test.use({ colorScheme: scheme, viewport: { width, height }, contextOptions: { reducedMotion: "reduce" } });

        test("no WCAG A/AA violations on overview, a module tab and the academic dialog", async ({ page }) => {
          await load(page, locale);
          for (const [id, tab] of [["erp", 1], ["image-lens", 1]] as const) {
            const dialog = await openCaseStudy(page, locale, id);
            for (const index of [0, tab]) {
              await dialog.getByRole("tab").nth(index).click();
              await page.waitForTimeout(150);
              // scoped to the open dialog: the page behind the overlay is covered by the audits in a11y.spec.ts
              const { violations } = await new AxeBuilder({ page }).include("[role=dialog]").withTags(TAGS).analyze();
              expect(
                violations.map((v) => `${id}/tab${index} ${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`),
              ).toEqual([]);
            }
            await dialog.getByRole("button", { name: locale === "en" ? "Close" : "Đóng" }).first().click();
            await expect(dialog).toBeHidden();
          }
        });
      });
    }
  }
}
