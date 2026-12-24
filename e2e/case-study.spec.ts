import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { savedTheme } from "./theme-choice";

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];
const IDS = ["erp", "carelink", "uv-portal", "uni-voice", "image-lens", "mario"];
const OPEN_LABEL = { en: "Read Case Study", vi: "Xem chi tiết" } as const;
type Locale = keyof typeof OPEN_LABEL;

async function load(page: Page, locale: Locale) {
  await page.goto(`/${locale}`);
  await page.waitForLoadState("networkidle");
}

/* Waits for the finite CSS animations and transitions inside the element (dialog zoom/fade, drawer slide, tab fade),
   so that measurements and axe's contrast check never sample a half-open state. */
async function animationsFinished(el: Locator) {
  await el.evaluate((node) =>
    Promise.all(
      node
        .getAnimations({ subtree: true })
        .filter((a) => a.effect?.getComputedTiming().endTime !== Infinity)
        .map((a) => a.finished.catch(() => {})),
    ),
  );
}

async function openCaseStudy(page: Page, locale: Locale, id: string) {
  const card = page.locator(`[data-testid="project-card"][data-project-id="${id}"]`);
  // below md the academic cards sit behind "Show more"
  if (!(await card.isVisible())) await page.getByTestId("projects-more").click();
  await card.scrollIntoViewIfNeeded();
  await card.getByRole("button", { name: OPEN_LABEL[locale] }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("tablist")).toBeVisible();
  await animationsFinished(dialog);
  return dialog;
}

test.describe("case study dialog (desktop)", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("the title is not followed by a subtitle repeating role, period and stack; the info strip carries them", async ({ page }) => {
    await load(page, "en");
    for (const id of IDS) {
      const dialog = await openCaseStudy(page, "en", id);
      expect(await dialog.getAttribute("aria-describedby"), id).toBeNull();
      await expect(dialog.getByRole("heading", { level: 2 })).toBeVisible();
      // no line that strings role, period and stack together
      await expect(dialog.getByText(/(Developer|Academic|Solo academic).* · .*(2023|2024|2026)/), id).toHaveCount(0);
      await expect(dialog.getByTestId("case-study-info"), id).toContainText("Period");
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
    }
  });

  test("info strip shows role, period, status and stack; team only where known", async ({ page }) => {
    await load(page, "en");
    const expectations: Record<string, { has: string[]; hasNot?: string[] }> = {
      erp: { has: ["Role", "Front-End Developer", "May 2024 – Feb 2026", "Private project", "Vue 3", "Quasar"], hasNot: ["Team"] },
      "uv-portal": {
        has: ["Front-End Developer", "Front-End lead (PIC), screen-reader testing", "Not yet released", "Mar 2026 – present"],
        hasNot: ["Team"],
      },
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

  for (const id of IDS) {
    test(`dialog fits its content: no dead area below the overview, never taller than 90vh (${id})`, async ({ page }) => {
      await load(page, "en");
      const dialog = await openCaseStudy(page, "en", id);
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
    });
  }
});

test.describe("case study dialog (mobile sheet)", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("full-screen sheet: every tab visible and 44px tall, a compact footer, one Close (the X at the top)", async ({ page }) => {
    await load(page, "en");
    for (const id of ["erp", "uv-portal"]) {
      const dialog = await openCaseStudy(page, "en", id);
      const box = (await dialog.boundingBox())!;
      expect(Math.round(box.height)).toBe(844);

      const list = dialog.getByRole("tablist");
      const lb = (await list.boundingBox())!;
      const tabs = await list.getByRole("tab").all();
      expect(tabs.length).toBeGreaterThanOrEqual(4);
      for (const tab of tabs) {
        const tb = (await tab.boundingBox())!;
        expect(Math.round(tb.height), `${id} tab height`).toBeGreaterThanOrEqual(44);
        // not clipped: inside the strip and inside the viewport, text not cut
        expect(tb.x, `${id} left`).toBeGreaterThanOrEqual(lb.x - 1);
        expect(tb.x + tb.width, `${id} right`).toBeLessThanOrEqual(lb.x + lb.width + 1);
        await expect(tab).toBeInViewport({ ratio: 1 });
        expect(await tab.evaluate((el) => el.scrollWidth <= el.clientWidth + 1), `${id} text fits`).toBe(true);
      }
      expect(await list.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
      expect(lb.height, "two rows at most").toBeLessThanOrEqual(2 * 56 + 16);

      // exactly one Close: the X at the top, 44px
      const closes = dialog.getByRole("button", { name: "Close" });
      await expect(closes).toHaveCount(1);
      const cb = (await closes.boundingBox())!;
      expect(cb.y).toBeLessThan(80);
      expect(Math.round(cb.height)).toBeGreaterThanOrEqual(44);
      expect(Math.round(cb.width)).toBeGreaterThanOrEqual(44);

      // footer is one compact row: icon-only Previous/Next with names, Contact me, all >= 44px
      const nav = dialog.getByRole("navigation", { name: "Project navigation" });
      const nb = (await nav.boundingBox())!;
      expect(nb.height, "footer height").toBeLessThanOrEqual(76);
      for (const name of [/^Previous project /, /^Next project /, "Contact me"]) {
        const b = (await dialog.getByRole("button", { name }).boundingBox())!;
        expect(Math.round(b.height), String(name)).toBeGreaterThanOrEqual(44);
        expect(Math.round(b.width), String(name)).toBeGreaterThanOrEqual(44);
      }
      // the content gets most of the screen
      const panel = (await dialog.getByRole("tabpanel").boundingBox())!;
      expect(panel.height, "content height").toBeGreaterThan(350);

      await closes.click();
      await expect(dialog).toBeHidden();
    }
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

const WATER_TABS = ["Overview", "Screen-Reader-First UI", "Long-Text Read-Aloud Pipeline", "Admin Entry-Point Tooling"];

for (const [label, width, height] of [["desktop", 1440, 900], ["mobile", 390, 844]] as const) {
  test.describe(`case study tabs with real input (${label})`, () => {
    test.use({ viewport: { width, height } });

    test("each Water Portal tab shows its own content: mouse click, keyboard arrows, Home/End", async ({ page }) => {
      await load(page, "en");
      const dialog = await openCaseStudy(page, "en", "uv-portal");
      const texts = new Map<string, string>();
      const panelText = async () => (await dialog.getByRole("tabpanel").innerText()).trim();

      for (const name of WATER_TABS) {
        await dialog.getByRole("tab", { name }).click();
        await expect(dialog.getByRole("tab", { name })).toHaveAttribute("aria-selected", "true");
        await expect(dialog.getByRole("tabpanel")).toHaveCount(1);
        if (name !== "Overview") await expect(dialog.getByRole("heading", { level: 3, name })).toBeVisible();
        texts.set(name, await panelText());
      }
      expect(new Set(texts.values()).size, "four different panels").toBe(4);
      expect(texts.get("Overview")).toContain("Key Impact");
      expect(texts.get("Screen-Reader-First UI")).toContain("Focus control");
      expect(texts.get("Long-Text Read-Aloud Pipeline")).toContain("Splitting");
      expect(texts.get("Admin Entry-Point Tooling")).toContain("Dictionaries");

      // keyboard: roving tabindex + arrow keys
      await dialog.getByRole("tab", { name: "Overview" }).click();
      const tabs = dialog.getByRole("tab");
      expect(await tabs.evaluateAll((els) => els.map((e) => e.getAttribute("tabindex")))).toEqual(["0", "-1", "-1", "-1"]);
      for (const name of WATER_TABS.slice(1)) {
        await page.keyboard.press("ArrowRight");
        await expect(dialog.getByRole("tab", { name })).toBeFocused();
        await expect(dialog.getByRole("tab", { name })).toHaveAttribute("aria-selected", "true");
        expect(await panelText()).toBe(texts.get(name));
      }
      await page.keyboard.press("ArrowRight"); // wraps
      await expect(dialog.getByRole("tab", { name: "Overview" })).toHaveAttribute("aria-selected", "true");
      await page.keyboard.press("End");
      await expect(dialog.getByRole("tab", { name: WATER_TABS[3] })).toHaveAttribute("aria-selected", "true");
      await page.keyboard.press("Home");
      await expect(dialog.getByRole("tab", { name: "Overview" })).toHaveAttribute("aria-selected", "true");
    });

    test("a bare click event (assistive-tech or scripted activation) also switches the tab", async ({ page }) => {
      await load(page, "en");
      const dialog = await openCaseStudy(page, "en", "uv-portal");
      const seen = new Set<string>();
      for (const name of WATER_TABS) {
        await dialog.getByRole("tab", { name }).evaluate((el) => (el as HTMLElement).click());
        await expect(dialog.getByRole("tab", { name })).toHaveAttribute("aria-selected", "true");
        seen.add((await dialog.getByRole("tabpanel").innerText()).trim());
      }
      expect(seen.size).toBe(4);
    });

    for (const id of IDS) {
      test(`the illustration shows the whole scene: no crop, readable size (${id})`, async ({ page }) => {
        await load(page, "en");
        const dialog = await openCaseStudy(page, "en", id);
        const art = dialog.getByTestId("case-study-art");
        const ab = (await art.boundingBox())!;
        expect(ab.width, `${id} art width`).toBeGreaterThanOrEqual(width >= 768 ? 250 : 120);
        expect(Math.abs(ab.width / ab.height - 400 / 186), `${id} aspect`).toBeLessThan(0.05);
        const scene = art.getByTestId("project-art-scene");
        const sb = (await scene.boundingBox())!;
        expect(sb.height, `${id} scene fills the frame`).toBeGreaterThanOrEqual(ab.height - 2);
        await expect(art.getByTestId("project-art-chip")).toBeHidden();
        await page.keyboard.press("Escape");
        await expect(dialog).toBeHidden();
      });
    }
  });
}

test.describe("case study content", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("Water Portal: verified key impact, lessons and the two roles", async ({ page }) => {
    await load(page, "en");
    const dialog = await openCaseStudy(page, "en", "uv-portal");
    const impact = dialog.getByRole("heading", { level: 3, name: "Key Impact" }).locator("..");
    for (const text of [
      "28-item screen-reader checklist narrowed to the 20 items that apply",
      "20 screens checked with real partner data",
      "about 107 pieces to about 11",
      "roughly 25,000 characters",
      "6 to 7 seconds of silence",
      "not released yet",
    ]) await expect(impact).toContainText(text);

    const lessons = dialog.getByTestId("case-study-lessons");
    await expect(lessons.getByRole("heading", { level: 3, name: "What I would do differently" })).toBeVisible();
    await expect(lessons.getByRole("listitem")).toHaveCount(3);
    await expect(lessons).toContainText("Test on Android earlier and more");
    await expect(lessons).toContainText("about 100 ms");
    await expect(lessons).toContainText("TalkBack does not read");
    await expect(dialog.getByTestId("case-study-info")).toContainText("Front-End lead (PIC), screen-reader testing");

    // the write-up link points at the published article
    await expect(dialog.getByRole("link", { name: "Read the write-up" })).toHaveAttribute(
      "href",
      "/en/writing/screen-reader-testing-webview",
    );
    await dialog.getByRole("link", { name: "Read the write-up" }).click();
    await expect(page).toHaveURL(/\/en\/writing\/screen-reader-testing-webview$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Testing a WebView");
  });

  test("only the Water Portal has lessons and the extra role", async ({ page }) => {
    await load(page, "en");
    for (const id of IDS.filter((i) => i !== "uv-portal")) {
      const dialog = await openCaseStudy(page, "en", id);
      await expect(dialog.getByTestId("case-study-lessons"), id).toHaveCount(0);
      await expect(dialog.getByTestId("case-study-writeup"), id).toHaveCount(0);
      await expect(dialog.getByTestId("case-study-info"), id).not.toContainText("lead (PIC)");
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
    }
  });

  test("diagrams expose their content as real text and lists", async ({ page }) => {
    await load(page, "en");
    const erp = await openCaseStudy(page, "en", "erp");
    const fig = erp.getByRole("figure", { name: "Three sites on one shared library" });
    await expect(fig.getByRole("listitem").filter({ hasText: /^Payroll engine$/ })).toBeVisible();
    for (const text of ["Admin", "POS", "CRM", "Shared component library", "code splitting", "do not depend on each other"]) {
      await expect(fig, text).toContainText(text);
    }
    await page.keyboard.press("Escape");
    await expect(erp).toBeHidden();

    const water = await openCaseStudy(page, "en", "uv-portal");
    const pipeline = water.getByRole("figure", { name: "Read-Aloud Pipeline" });
    await expect(pipeline.getByRole("listitem")).toHaveCount(5);
    const gate = water.getByRole("figure", { name: "VoiceOver focus gate" });
    await expect(gate.getByRole("listitem")).toHaveCount(4);
    await expect(gate).toContainText("About 400 ms later");
    await expect(gate).toContainText("inert and aria-hidden");
    await expect(gate).toContainText("Back joins the swipe order");
    const bars = water.getByRole("figure", { name: "Pieces to read on the full terms page" });
    await expect(bars).toContainText("Before");
    await expect(bars).toContainText("about 107 pieces");
    await expect(bars).toContainText("about 11 pieces");
  });

  test("diagram animation stops under prefers-reduced-motion", async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await load(page, "en");
    const dialog = await openCaseStudy(page, "en", "erp");
    const names = await dialog
      .getByTestId("case-study-diagram")
      .locator(".ill-dash")
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).animationName));
    expect(names.length).toBeGreaterThan(0);
    expect(new Set(names)).toEqual(new Set(["none"]));
    await ctx.close();
  });
});

test.describe("case study diagrams at 390px", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  for (const id of IDS) {
    test(`no diagram or panel overflows sideways and diagram text is at least 12px (${id})`, async ({ page }) => {
      await load(page, "en");
      const dialog = await openCaseStudy(page, "en", id);
      const fig = dialog.getByTestId("case-study-diagram");
      await fig.scrollIntoViewIfNeeded();
      const m = await dialog.evaluate((el) => {
        const diagram = el.querySelector<HTMLElement>('[data-testid="case-study-diagram"]')!;
        const dr = diagram.getBoundingClientRect();
        const small = [...diagram.querySelectorAll<HTMLElement>("p, li, span")]
          .filter((n) => n.childElementCount === 0 && n.textContent?.trim() && !n.closest("[aria-hidden='true']"))
          .filter((n) => parseFloat(getComputedStyle(n).fontSize) < 12)
          .map((n) => n.textContent);
        const wide = [...diagram.querySelectorAll<HTMLElement>("*")].filter((n) => n.getBoundingClientRect().right > dr.right + 1);
        return { overflowX: diagram.scrollWidth > diagram.clientWidth + 1, small, wide: wide.length, right: dr.right, vw: innerWidth };
      });
      expect(m.overflowX, `${id} overflow`).toBe(false);
      expect(m.small, `${id} small text`).toEqual([]);
      expect(m.wide, `${id} children past the frame`).toBe(0);
      expect(m.right, `${id} inside viewport`).toBeLessThanOrEqual(m.vw);
      await page.getByRole("button", { name: "Close" }).click();
      await expect(dialog).toBeHidden();
    });
  }
});

/* The Before / After bars: the fill must sit inside the track's border with a gap, never painted over its rounded ends */
async function expectBarFillsInsideTracks(page: Page, locale: Locale, label: string) {
  await load(page, locale);
  const dialog = await openCaseStudy(page, locale, "uv-portal");
  const bars = dialog.getByRole("figure", { name: label });
  await bars.scrollIntoViewIfNeeded();
  const rows = await bars.getByTestId("compare-track").evaluateAll((tracks) =>
    tracks.map((track) => {
      const fill = track.querySelector<HTMLElement>('[data-testid="compare-fill"]')!;
      const t = track.getBoundingClientRect();
      const f = fill.getBoundingClientRect();
      const cs = getComputedStyle(track);
      const border = parseFloat(cs.borderTopWidth);
      return {
        gapLeft: f.left - (t.left + border),
        gapRight: t.right - border - f.right,
        gapTop: f.top - (t.top + border),
        gapBottom: t.bottom - border - f.bottom,
        trackRadius: parseFloat(cs.borderTopLeftRadius),
        fillRadius: parseFloat(getComputedStyle(fill).borderTopLeftRadius),
        fillHeight: f.height,
        fillWidth: f.width,
        border,
      };
    }),
  );
  expect(rows).toHaveLength(2);
  for (const r of rows) {
    // an inset on every side, so the border is never overpainted
    for (const gap of [r.gapLeft, r.gapRight, r.gapTop, r.gapBottom]) expect(gap).toBeGreaterThanOrEqual(1);
    // both ends are round, so the fill follows the curve of the track instead of poking into it
    expect(r.fillRadius).toBeGreaterThanOrEqual(r.fillHeight / 2 - 0.5);
    expect(r.trackRadius).toBeGreaterThanOrEqual(r.fillHeight / 2 + r.gapTop + r.border - 0.5);
    expect(r.fillWidth).toBeGreaterThanOrEqual(r.fillHeight - 0.5);
  }
}

for (const scheme of ["light", "dark"] as const) {
  test.describe(`case study Before / After bars (${scheme})`, () => {
    test.use({ colorScheme: scheme });

    test("desktop: the fill sits inside the track border", async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await expectBarFillsInsideTracks(page, "en", "Pieces to read on the full terms page");
    });

    test("390px: the fill sits inside the track border", async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await expectBarFillsInsideTracks(page, "en", "Pieces to read on the full terms page");
    });
  });
}

test.describe("case study Before / After bars (Vietnamese, forced colors)", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("the fill keeps a colour different from the track and the track keeps a visible outline", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active" });
    await load(page, "vi");
    const dialog = await openCaseStudy(page, "vi", "uv-portal");
    const fills = dialog.getByTestId("compare-fill");
    await expect(fills).toHaveCount(2);
    const track = dialog.getByTestId("compare-track").first();
    const [fillBg, trackBg, trackBorder] = await Promise.all([
      fills.first().evaluate((el) => getComputedStyle(el).backgroundColor),
      track.evaluate((el) => getComputedStyle(el).backgroundColor),
      track.evaluate((el) => getComputedStyle(el).borderTopColor),
    ]);
    expect(fillBg).not.toBe(trackBg);
    expect(trackBorder).not.toBe(trackBg);
  });
});

/* The page scroll-progress bar describes the page behind a modal, so it must not draw over an open dialog or sheet */
for (const [name, viewport] of [["desktop", { width: 1440, height: 900 }], ["mobile sheet", { width: 390, height: 844 }]] as const) {
  test.describe(`page scroll progress while a case study is open (${name})`, () => {
    test.use({ viewport });

    test("is hidden while the dialog is open and returns, with the same value, after closing", async ({ page }) => {
      await load(page, "en");
      const bar = page.getByTestId("scroll-progress");
      const fill = bar.locator("> div").first();
      const card = page.locator('[data-testid="project-card"][data-project-id="erp"]');
      await card.scrollIntoViewIfNeeded();
      await expect(bar).toBeVisible();
      // the bar's fill width is (scroll position / scrollable height) of the viewport width, once the spring settles
      const shown = () =>
        fill.evaluate((el) => {
          const max = document.documentElement.scrollHeight - innerHeight;
          return Math.abs(el.getBoundingClientRect().width - (scrollY / max) * innerWidth);
        });
      await expect.poll(shown).toBeLessThan(2);
      expect(await fill.evaluate((el) => el.getBoundingClientRect().width)).toBeGreaterThan(10);

      const dialog = await openCaseStudy(page, "en", "erp");
      await expect(bar).toBeHidden();
      // nothing of it is drawn on top of the dialog's top edge
      const top = await dialog.evaluate((el) => el.getBoundingClientRect().top);
      expect(top).toBeGreaterThanOrEqual(0);

      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(bar).toBeVisible();
      await expect.poll(shown).toBeLessThan(2);
      expect(await fill.evaluate((el) => el.getBoundingClientRect().width)).toBeGreaterThan(10);
    });
  });
}

test.describe("page scroll progress under the mobile menu sheet", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("is hidden while the menu is open and visible again after closing", async ({ page }) => {
    await load(page, "en");
    const bar = page.getByTestId("scroll-progress");
    await page.mouse.wheel(0, 600);
    await expect(bar).toBeVisible();
    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(bar).toBeHidden();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(bar).toBeVisible();
  });
});

test.describe("case study dialog (Vietnamese)", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("labels, subtitle and actions are translated", async ({ page }) => {
    await load(page, "vi");
    const dialog = await openCaseStudy(page, "vi", "erp");
    expect(await dialog.getAttribute("aria-describedby")).toBeNull();
    const strip = dialog.getByTestId("case-study-info");
    for (const text of ["Vai trò", "Thời gian", "Trạng thái", "Dự án riêng tư", "Công nghệ chính"]) {
      await expect(strip).toContainText(text);
    }
    await expect(dialog.getByRole("tab", { name: "Tổng quan" })).toBeVisible();
    await expect(dialog.getByRole("heading", { level: 3, name: "Thách thức" })).toBeVisible();
    await dialog.getByRole("tab").nth(1).click();
    for (const label of ["Bối cảnh", "Mình đã làm", "Kết quả"]) {
      await expect(dialog.getByRole("heading", { level: 4, name: label, exact: true })).toBeVisible();
    }
    await expect(dialog.getByRole("button", { name: "Liên hệ với mình" })).toBeVisible();
    await expect(dialog.getByRole("button", { name: /^Dự án tiếp theo / })).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Đóng" })).toBeVisible();
    await expect(dialog).not.toContainText("Context");

    // academic project in VI: code link + team label
    await page.keyboard.press("Escape");
    const mario = await openCaseStudy(page, "vi", "image-lens");
    await expect(mario.getByRole("link", { name: "Xem mã nguồn" })).toBeVisible();
    await expect(mario.getByTestId("case-study-info")).toContainText("Nhóm 4 người");

    // Water Portal: lessons, the extra role and the write-up link, translated
    await page.keyboard.press("Escape");
    const water = await openCaseStudy(page, "vi", "uv-portal");
    await expect(water.getByRole("heading", { level: 3, name: "Điều mình sẽ làm khác đi" })).toBeVisible();
    await expect(water.getByTestId("case-study-info")).toContainText("Phụ trách front-end (PIC), kiểm thử screen reader");
    await expect(water.getByRole("link", { name: "Đọc bài viết (bằng tiếng Anh)" })).toHaveAttribute(
      "href",
      "/vi/writing/screen-reader-testing-webview",
    );
    await expect(water.getByRole("figure", { name: "Cổng focus của VoiceOver" })).toBeVisible();
  });
});

/* One test per project: each opens a dialog and runs axe twice, which on a slow CI runner does not fit six times
   into one test timeout. The number is the module tab audited besides the overview. */
const AXE_TABS = [["erp", 1], ["carelink", 1], ["uv-portal", 2], ["uni-voice", 1], ["image-lens", 1], ["mario", 1]] as const;

for (const scheme of ["light", "dark"] as const) {
  for (const locale of ["en", "vi"] as const) {
    for (const [width, height] of [[1440, 900], [390, 844]]) {
      test.describe(`axe: open case study (${scheme}, ${locale}, ${width}px)`, () => {
        test.use({ colorScheme: scheme, ...savedTheme(scheme), viewport: { width, height }, contextOptions: { reducedMotion: "reduce" } });

        for (const [id, tab] of AXE_TABS) {
          test(`no WCAG A/AA violations on the overview (diagram included) and a module tab: ${id}`, async ({ page }) => {
            test.setTimeout(60_000);
            await load(page, locale);
            const dialog = await openCaseStudy(page, locale, id);
            for (const index of [0, tab]) {
              const trigger = dialog.getByRole("tab").nth(index);
              await trigger.click();
              await expect(trigger).toHaveAttribute("aria-selected", "true");
              await expect(dialog.getByRole("tabpanel")).toBeVisible();
              await animationsFinished(dialog);
              // scoped to the open dialog: the page behind the overlay is covered by the audits in a11y.spec.ts
              const { violations } = await new AxeBuilder({ page }).include("[role=dialog]").withTags(TAGS).analyze();
              expect(
                violations.map((v) => `${id}/tab${index} ${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`),
              ).toEqual([]);
            }
            await dialog.getByRole("button", { name: locale === "en" ? "Close" : "Đóng" }).first().click();
            await expect(dialog).toBeHidden();
          });
        }
      });
    }
  }
}
