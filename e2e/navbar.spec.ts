import { expect as baseExpect, test, type Page } from "@playwright/test";
import { screenReaderTestingWebview as REAL } from "../src/content/writing/screen-reader-testing-webview";

// Leaving an article for the home page hydrates the whole home page, which can take a few
// seconds on a busy CI runner, so assertions about the arrival get more room than the default 5s.
const expect = baseExpect.configure({ timeout: 15_000 });

const SECTIONS = [
  ["about", "About", "Giới thiệu"],
  ["skills", "Skills", "Kỹ năng"],
  ["projects", "Projects", "Dự án"],
  ["experience", "Experience", "Kinh nghiệm"],
  ["contact", "Contact", "Liên hệ"],
] as const;
const ARTICLE = `/en/writing/${REAL.slug}`;

const desktopNav = (page: Page) => page.locator("header nav");
const current = (page: Page) => desktopNav(page).locator("[aria-current]");
const jumpTo = (page: Page, id: string) =>
  page.evaluate((i) => document.getElementById(i)!.scrollIntoView({ behavior: "instant", block: "start" }), id);

test.describe("home: scroll-spy", () => {
  test("nothing is active in the hero and Writing is never active on the home page", async ({ page }) => {
    await page.goto("/en");
    await expect(current(page)).toHaveCount(0);
    await jumpTo(page, "projects");
    await expect(current(page)).toHaveCount(1);
    await expect(desktopNav(page).getByRole("link", { name: "Writing" })).not.toHaveAttribute("aria-current", /.+/);
  });

  for (const [id, en] of SECTIONS) {
    test(`${en} is the only active item, as aria-current=location, when #${id} is in view`, async ({ page }) => {
      await page.goto("/en");
      await jumpTo(page, id);
      const link = desktopNav(page).getByRole("link", { name: en, exact: true });
      await expect(link).toHaveAttribute("aria-current", "location");
      await expect(current(page)).toHaveCount(1);
    });
  }

  test("the active item changes at each section boundary", async ({ page }) => {
    await page.goto("/en");
    for (const [i, [id, en]] of SECTIONS.entries()) {
      if (id === "contact") break; // the bottom case below covers the last one
      const next = SECTIONS[i + 1][1];
      const y = await page.evaluate(
        (ids) => {
          const top = (s: string) => document.getElementById(s)!.getBoundingClientRect().top + window.scrollY;
          return { here: top(ids[0]), next: top(ids[1]), line: window.innerHeight * 0.35 };
        },
        [id, SECTIONS[i + 1][0]],
      );
      // 20px before the next section crosses the 35% line: still this one. 20px after: the next one.
      await page.evaluate((v) => window.scrollTo(0, v), y.next - y.line - 20);
      await expect(desktopNav(page).getByRole("link", { name: en, exact: true })).toHaveAttribute("aria-current", "location");
      await page.evaluate((v) => window.scrollTo(0, v), y.next - y.line + 20);
      await expect(desktopNav(page).getByRole("link", { name: next, exact: true })).toHaveAttribute("aria-current", "location");
      await expect(current(page)).toHaveCount(1);
    }
  });

  test("Contact is active at the very bottom", async ({ page }) => {
    await page.goto("/en");
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(desktopNav(page).getByRole("link", { name: "Contact", exact: true })).toHaveAttribute("aria-current", "location");
    await expect(current(page)).toHaveCount(1);
  });

  test("clicking a section link scrolls to it and the scroll progress bar is still there", async ({ page }) => {
    await page.goto("/en");
    await desktopNav(page).getByRole("link", { name: "Projects", exact: true }).click();
    await expect(page).toHaveURL(/\/en#projects$/);
    await expect.poll(() => page.evaluate(() => Math.round(document.getElementById("projects")!.getBoundingClientRect().top))).toBeLessThan(80);
    await expect(desktopNav(page).getByRole("link", { name: "Projects", exact: true })).toHaveAttribute("aria-current", "location");
    await expect(page.getByTestId("scroll-progress")).toBeAttached();
  });

  test("with reduced motion the click lands without animating", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("/en");
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe("auto");
    await desktopNav(page).getByRole("link", { name: "Experience", exact: true }).click();
    await expect.poll(() => page.evaluate(() => Math.round(document.getElementById("experience")!.getBoundingClientRect().top))).toBeLessThan(80);
    await ctx.close();
  });
});

test.describe("Writing pages", () => {
  for (const path of ["/en/writing", ARTICLE]) {
    test(`${path}: Writing is the only active item (aria-current=page), scroll-spy stays off`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      await page.goto(path);
      const writing = desktopNav(page).getByRole("link", { name: "Writing", exact: true });
      await expect(writing).toHaveAttribute("aria-current", "page");
      await expect(current(page)).toHaveCount(1);
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await page.evaluate(() => window.scrollTo(0, 300));
      await expect(current(page)).toHaveCount(1);
      await expect(writing).toHaveAttribute("aria-current", "page");
      expect(errors).toEqual([]);
    });
  }

  test("moving from a scrolled home page to Writing leaves no section highlighted", async ({ page }) => {
    await page.goto("/en");
    await jumpTo(page, "contact");
    await expect(current(page)).toHaveCount(1);
    await desktopNav(page).getByRole("link", { name: "Writing", exact: true }).click();
    await expect(page).toHaveURL(/\/en\/writing$/);
    await page.evaluate(() => window.scrollTo(0, 200));
    await expect(current(page)).toHaveCount(1);
    await expect(desktopNav(page).getByRole("link", { name: "Writing", exact: true })).toHaveAttribute("aria-current", "page");
  });

  test("going back home from Writing turns the scroll-spy on again", async ({ page }) => {
    await page.goto("/en/writing");
    await desktopNav(page).getByRole("link", { name: "Skills", exact: true }).click();
    await expect(page).toHaveURL(/\/en#skills$/);
    await expect(desktopNav(page).getByRole("link", { name: "Skills", exact: true })).toHaveAttribute("aria-current", "location");
    await expect(desktopNav(page).getByRole("link", { name: "Writing", exact: true })).not.toHaveAttribute("aria-current", /.+/);
  });

  // The smooth scroll after leaving the article can take seconds on a loaded runner, so the whole
  // matrix lands instantly (reduced motion) and one test below keeps the normal-motion path.
  test.describe("landing on the section", () => {
    test.use({ contextOptions: { reducedMotion: "reduce" } });

    for (const [id, en] of SECTIONS) {
      test(`from the article, ${en} goes to /en#${id} and lands on the section`, async ({ page }) => {
        await page.goto(ARTICLE);
        const link = desktopNav(page).getByRole("link", { name: en, exact: true });
        await expect(link).toHaveAttribute("href", `/en#${id}`);
        await link.click();
        await expect(page).toHaveURL(new RegExp(`/en#${id}$`));
        await expect.poll(() => page.evaluate((i) => Math.round(document.getElementById(i)!.getBoundingClientRect().top), id)).toBeLessThan(120);
        await expect(desktopNav(page).getByRole("link", { name: en, exact: true })).toHaveAttribute("aria-current", "location");
      });
    }

    test("from the VI article, Dự án goes to /vi#projects", async ({ page }) => {
      await page.goto(`/vi/writing/${REAL.slug}`);
      await desktopNav(page).getByRole("link", { name: "Dự án", exact: true }).click();
      await expect(page).toHaveURL(/\/vi#projects$/);
      await expect.poll(() => page.evaluate(() => Math.round(document.getElementById("projects")!.getBoundingClientRect().top))).toBeLessThan(120);
    });
  });

  test("with normal motion the landing still ends on the section", async ({ page }) => {
    await page.goto(ARTICLE);
    await desktopNav(page).getByRole("link", { name: "Projects", exact: true }).click();
    await expect(page).toHaveURL(/\/en#projects$/);
    await expect.poll(() => page.evaluate(() => Math.round(document.getElementById("projects")!.getBoundingClientRect().top)), { timeout: 30_000 }).toBeLessThan(120);
  });

  test("the logo goes to the home page", async ({ page }) => {
    await page.goto(ARTICLE);
    await page.getByRole("button", { name: "pahopu — Home" }).click();
    await expect(page).toHaveURL(/\/en$/);
  });
});

test.describe("mobile menu", () => {
  test.use({ viewport: { width: 390, height: 844 } });
  const menu = (page: Page) => page.getByRole("dialog");

  test("home: the active section is exposed with aria-current, and the menu closes after a click", async ({ page }) => {
    await page.goto("/en");
    await jumpTo(page, "skills");
    await page.getByRole("button", { name: /^(Open menu|Mở menu)$/ }).click();
    await expect(menu(page).getByRole("link", { name: "Skills" })).toHaveAttribute("aria-current", "location");
    await expect(menu(page).locator("[aria-current]")).toHaveCount(1);
    await menu(page).getByRole("link", { name: "Contact" }).click();
    await expect(menu(page)).toHaveCount(0);
    await expect(page).toHaveURL(/\/en#contact$/);
    await expect.poll(() => page.evaluate(() => Math.round(document.getElementById("contact")!.getBoundingClientRect().top))).toBeLessThan(200);
  });

  test("article: Writing is aria-current=page, a section link goes home with the hash and closes the menu", async ({ page }) => {
    await page.goto(ARTICLE);
    await page.getByRole("button", { name: /^(Open menu|Mở menu)$/ }).click();
    await expect(menu(page).getByRole("link", { name: "Writing" })).toHaveAttribute("aria-current", "page");
    await expect(menu(page).locator("[aria-current]")).toHaveCount(1);
    await menu(page).getByRole("link", { name: "Projects" }).click();
    await expect(menu(page)).toHaveCount(0);
    await expect(page).toHaveURL(/\/en#projects$/);
    await expect.poll(() => page.evaluate(() => Math.round(document.getElementById("projects")!.getBoundingClientRect().top))).toBeLessThan(120);
  });

  test("keyboard: Escape closes the menu and focus returns to the trigger", async ({ page }) => {
    await page.goto(ARTICLE);
    const trigger = page.getByRole("button", { name: /^(Open menu|Mở menu)$/ });
    await trigger.click();
    await expect(menu(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(menu(page)).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });
});

test.describe("navbar fits", () => {
  for (const locale of ["en", "vi"]) {
    for (const width of [1024, 1280, 1440]) {
      test(`${locale} at ${width}px: no wrapping, nothing overlaps or overflows`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(`/${locale}/writing`);
        const boxes = await page.evaluate(() => {
          const nav = document.querySelector("header nav")!;
          const items = [...nav.querySelectorAll("a, button")].filter((el) => !el.querySelector("a, button")).map((el) => {
            const r = el.getBoundingClientRect();
            return { text: (el.textContent ?? "").trim(), left: r.left, right: r.right, height: r.height };
          });
          return { items, docOverflow: document.documentElement.scrollWidth - window.innerWidth, navRight: nav.getBoundingClientRect().right, logoRight: document.querySelector("header button")!.getBoundingClientRect().right, firstLeft: nav.getBoundingClientRect().left };
        });
        expect(boxes.docOverflow).toBeLessThanOrEqual(0);
        expect(boxes.navRight).toBeLessThanOrEqual(width);
        expect(boxes.firstLeft).toBeGreaterThan(boxes.logoRight);
        for (const it of boxes.items) expect(it.height, it.text).toBeLessThan(48); // a wrapped label would be taller
        for (let i = 1; i < boxes.items.length; i++) expect(boxes.items[i].left, boxes.items[i].text).toBeGreaterThanOrEqual(boxes.items[i - 1].right);
      });
    }
  }

  for (const width of [360, 390, 430]) {
    test(`mobile ${width}px: no sideways scroll and the menu trigger is visible`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/vi/writing");
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
      await expect(page.getByRole("button", { name: /^(Open menu|Mở menu)$/ })).toBeVisible();
    });
  }
});
