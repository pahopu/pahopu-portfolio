import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { carPricePredictionRealListings as PAPER } from "../src/content/writing/car-price-prediction-real-listings";
import { screenReaderTestingWebview as REAL } from "../src/content/writing/screen-reader-testing-webview";
import { localizeArticle } from "../src/content/writing";
import { savedTheme } from "./theme-choice";

// Normal build. The e2e builds also contain a draft fixture article (NEXT_PUBLIC_E2E_DRAFT_FIXTURE=1),
// which must never show up anywhere because SHOW_DRAFTS is off here.
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];
const SITE = "https://pahopu-portfolio.vercel.app";
const FIXTURE = "e2e-draft-fixture";

async function audit(page: Page) {
  await page.waitForLoadState("networkidle");
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(
    violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`),
  ).toEqual([]);
}

test.describe("a draft stays hidden in a normal build", () => {
  for (const locale of ["en", "vi"]) {
    test(`/${locale}/writing/${FIXTURE} is a themed 404`, async ({ page }) => {
      const res = await page.goto(`/${locale}/writing/${FIXTURE}`);
      expect(res?.status()).toBe(404);
      await expect(page.getByRole("heading", { level: 1, name: /Lost in the stars|Lạc giữa các vì sao/ })).toBeVisible();
    });
  }

  test("it is not in the list, sitemap, JSON-LD or the page source", async ({ page, request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).not.toContain(FIXTURE);

    await page.goto("/en/writing");
    await expect(page.getByText("Draft", { exact: true })).toHaveCount(0);
    expect(await page.content()).not.toContain("E2E draft fixture");

    const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(ld.join(" ")).not.toContain(FIXTURE);
  });
});

test.describe("the published article", () => {
  test.skip(!REAL.published, "the article is currently unpublished");
  const URL_EN = `/en/writing/${REAL.slug}`;
  const URL_VI = `/vi/writing/${REAL.slug}`;

  for (const [locale, label] of [["en", "Writing"], ["vi", "Bài viết"]] as const) {
    test(`/${locale} nav shows ${label} and it opens the list`, async ({ page }) => {
      await page.goto(`/${locale}`);
      await page.getByRole("navigation").getByRole("link", { name: label, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`/${locale}/writing$`));
      await expect(page.getByRole("heading", { level: 1, name: label })).toBeVisible();
    });

    test(`/${locale} mobile menu shows ${label}`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`/${locale}`);
      await page.getByRole("button", { name: /^(Open menu|Mở menu)$/ }).click();
      await expect(page.getByRole("dialog").getByRole("link", { name: label })).toBeVisible();
    });
  }

  test("the list shows the article, without a Draft badge", async ({ page }) => {
    await page.goto("/en/writing");
    const card = page.getByRole("listitem").filter({ hasText: REAL.title });
    await expect(card).toHaveCount(1);
    await expect(card.getByText("Draft", { exact: true })).toHaveCount(0);
    await card.getByRole("link", { name: REAL.title }).click();
    await expect(page).toHaveURL(new RegExp(`${URL_EN}$`));
  });

  test("the English article is reachable and well formed", async ({ page }) => {
    const res = await page.goto(URL_EN);
    expect(res?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(REAL.title);
    await expect(page.locator("#article-body")).toHaveAttribute("lang", "en");
    await expect(page.getByText("Draft", { exact: true })).toHaveCount(0);
    await expect(page.getByText("This article is written in English.")).toHaveCount(0);
    await expect(page.locator("time")).toHaveAttribute("datetime", REAL.date);
    await expect(page.getByRole("link", { name: "Back to Writing" })).toHaveAttribute("href", "/en/writing");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /^index/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${SITE}${URL_EN}`);
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content", "article");
    await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute("content", /opengraph-image/);
  });

  for (const original of [REAL, PAPER]) {
    test(`/vi/writing/${original.slug} is Vietnamese throughout`, async ({ page, request }) => {
      const article = localizeArticle(original, "vi");
      const url = `${SITE}/vi/writing/${original.slug}`;
      const res = await page.goto(`/vi/writing/${original.slug}`);
      expect(res?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", "vi");
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(article.title);
      await expect(page.getByRole("heading", { level: 1 })).toHaveAttribute("lang", "vi");
      await expect(page.locator("#article-body")).toHaveAttribute("lang", "vi");
      await expect(page.locator("article")).not.toContainText(/tiếng Anh\./);
      await expect(page.locator("article header")).toContainText("Tiếng Việt");

      const headings = article.blocks.flatMap((b) => (b.type === "heading" ? [b.text] : []));
      await expect(page.locator("#article-body h2")).toHaveText(headings);
      const toc = page.getByRole("navigation", { name: "Trong bài viết" }).getByRole("link");
      await expect(toc).toHaveText(headings);
      // every contents link has its target
      for (const href of await toc.evaluateAll((els) => els.map((el) => el.getAttribute("href")!))) {
        await expect(page.locator(`[id="${href.slice(1)}"]`)).toHaveCount(1);
      }

      await expect(page).toHaveTitle(new RegExp(article.title.slice(0, 30)));
      await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", article.description);
      for (const meta of ['meta[property="og:title"]', 'meta[name="twitter:title"]']) {
        await expect(page.locator(meta)).toHaveAttribute("content", article.title);
      }
      await expect(page.locator('meta[property="og:description"]')).toHaveAttribute("content", article.description);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", url);
      await expect(page.locator('link[rel="alternate"][hreflang="vi"]')).toHaveAttribute("href", url);

      const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
      expect(blocks.map((b) => JSON.parse(b)).find((d) => d["@type"] === "Article")).toMatchObject({
        headline: article.title,
        description: article.description,
        inLanguage: "vi",
        url,
      });
      expect(await (await request.get("/sitemap.xml")).text()).toContain(`<loc>${url}</loc>`);
      await expect(page.getByRole("link", { name: "Quay lại Bài viết" })).toHaveAttribute("href", "/vi/writing");
    });

    for (const scheme of ["light", "dark"] as const) {
      test.describe(`/vi ${original.slug} at 390px (${scheme})`, () => {
        test.use({ colorScheme: scheme, ...savedTheme(scheme), contextOptions: { reducedMotion: "reduce" } });
        test("does not scroll sideways and passes axe", async ({ page }) => {
          await page.setViewportSize({ width: 390, height: 844 });
          await page.goto(`/vi/writing/${original.slug}`);
          expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
          await audit(page);
        });
      });
    }
  }

  test("the list on /vi shows Vietnamese titles and summaries", async ({ page }) => {
    await page.goto("/vi/writing");
    const shown = [PAPER, REAL].map((a) => localizeArticle(a, "vi"));
    await expect(page.getByRole("listitem").getByRole("heading", { level: 2 })).toHaveText(shown.map((a) => a.title));
    for (const a of shown) await expect(page.getByText(a.description)).toHaveAttribute("lang", "vi");
    await expect(page.locator("main")).not.toContainText("(tiếng Anh)");
  });

  test("the Vietnamese R² chart uses decimal commas", async ({ page }) => {
    await page.goto(`/vi/writing/${PAPER.slug}`);
    const chart = page.getByRole("figure", { name: /Vẽ lại từ Bảng 2/ });
    await expect(chart.getByRole("listitem")).toHaveText([/0,776/, /0,698/, /0,594/, /0,339/, /0,011/, /-0,041/]);
    await expect(chart).toContainText("Không vẽ: Linear Regression");
  });

  test("Article JSON-LD is valid and the sitemap lists both locales", async ({ page, request }) => {
    await page.goto(URL_EN);
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const article = blocks.map((b) => JSON.parse(b)).find((d) => d["@type"] === "Article");
    expect(article).toMatchObject({
      "@context": "https://schema.org",
      "@type": "Article",
      headline: REAL.title,
      description: REAL.description,
      datePublished: REAL.date,
      inLanguage: "en",
      url: `${SITE}${URL_EN}`,
      author: { "@id": `${SITE}/#person` },
    });

    const sitemap = await (await request.get("/sitemap.xml")).text();
    for (const url of [`${SITE}/en/writing`, `${SITE}/vi/writing`, `${SITE}${URL_EN}`, `${SITE}${URL_VI}`]) {
      expect(sitemap).toContain(`<loc>${url}</loc>`);
    }
  });

  test("the table and table of contents of the article", async ({ page }) => {
    await page.goto(URL_EN);
    const h2s = await page.locator("#article-body h2").allTextContents();
    expect(h2s.length).toBeGreaterThan(1);
    await expect(page.getByRole("navigation", { name: "On this page" }).getByRole("link")).toHaveText(h2s);
    const table = page.getByRole("table");
    await expect(table.locator("caption")).not.toBeEmpty();
    await expect(table.locator('th[scope="col"]')).toHaveCount(3);
    await expect(table.locator('th[scope="row"]')).toHaveCount(4);
  });

  for (const scheme of ["light", "dark"] as const) {
    test.describe(`axe (${scheme})`, () => {
      test.use({ colorScheme: scheme, ...savedTheme(scheme), contextOptions: { reducedMotion: "reduce" } });

      for (const path of [URL_EN, URL_VI, "/en/writing", "/vi/writing"]) {
        test(`${path} has no WCAG A/AA violations`, async ({ page }) => {
          await page.goto(path);
          await audit(page);
        });
      }

      test("mobile article has no violations", async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 });
        await page.goto(URL_EN);
        await audit(page);
      });
    });
  }

  test("on mobile the table becomes one card per row, with nothing clipped or scrolling sideways", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(URL_EN);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    const table = page.getByRole("table");
    await expect(table.locator("caption")).toBeVisible();
    // Table semantics are kept for assistive tech: 3 column headers, a row header per row
    await expect(page.getByRole("columnheader")).toHaveCount(3);
    await expect(page.getByRole("rowheader")).toHaveCount(4);
    await expect(page.getByRole("row")).toHaveCount(5);
    const cells = await table.evaluate((el) => {
      const box = el.getBoundingClientRect();
      return {
        scrolls: el.scrollWidth > el.clientWidth || (el.parentElement?.scrollWidth ?? 0) > (el.parentElement?.clientWidth ?? 0),
        clipped: [...el.querySelectorAll("tbody th, tbody td")].filter((c) => {
          const r = c.getBoundingClientRect();
          return r.right > window.innerWidth + 0.5 || r.left < -0.5 || r.right > box.right + 0.5;
        }).length,
      };
    });
    expect(cells).toEqual({ scrolls: false, clipped: 0 });
    // Every cell's text is visible, including the long "Example and reason" ones, each with its visible label
    for (const reason of ["Voice and pronunciation.", "The portal has no pop-ups.", "its own text-size setting", "a due date and a test result"]) {
      await expect(table.getByText(reason)).toBeVisible();
    }
    await expect(table.getByText("Example and reason", { exact: true }).first()).toBeVisible();
    await expect(table.getByText("Count", { exact: true }).first()).toBeVisible();
  });

  test("on desktop it stays a real table with its header row", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(URL_EN);
    expect(await page.getByRole("table").evaluate((el) => getComputedStyle(el).display)).toBe("table");
    await expect(page.getByRole("columnheader", { name: "Example and reason" })).toBeVisible();
    await expect(page.getByRole("table").getByText("Count", { exact: true }).locator("visible=true")).toHaveCount(1);
  });

  test("the skip link is reachable by keyboard and lands on the article body", async ({ page }) => {
    await page.goto(URL_EN);
    const skip = page.getByRole("link", { name: "Skip to the article" });
    await skip.focus();
    await expect(skip).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#article-body$/);
  });
});

test.describe("the car price article", () => {
  const PATH = `/en/writing/${PAPER.slug}`;

  test("is listed above the first article, and reachable from the paper card", async ({ page }) => {
    await page.goto("/en/writing");
    await expect(page.getByRole("listitem").getByRole("heading", { level: 2 })).toHaveText([PAPER.title, REAL.title]);
    await page
      .locator('section[aria-labelledby="publications-heading"]')
      .getByRole("link", { name: "Plain-language write-up" })
      .click();
    await expect(page).toHaveURL(new RegExp(`${PATH}$`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(PAPER.title);
  });

  test("returns 200, with Article JSON-LD and both locales in the sitemap", async ({ page, request }) => {
    const res = await page.goto(PATH);
    expect(res?.status()).toBe(200);
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(blocks.map((b) => JSON.parse(b)).find((d) => d["@type"] === "Article")).toMatchObject({
      headline: PAPER.title,
      description: PAPER.description,
      datePublished: PAPER.date,
      url: `${SITE}${PATH}`,
    });
    const sitemap = await (await request.get("/sitemap.xml")).text();
    for (const locale of ["en", "vi"]) expect(sitemap).toContain(`<loc>${SITE}/${locale}/writing/${PAPER.slug}</loc>`);
  });

  test("on mobile the table becomes cards and the chart stays inside the screen", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(PATH);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    const table = page.getByRole("table");
    await expect(table).toHaveCount(1);
    expect(await table.locator("tbody tr").first().evaluate((el) => getComputedStyle(el).display)).toBe("block");
    expect(await table.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
    await expect(table.getByText("Tuned", { exact: true }).locator("visible=true")).not.toHaveCount(0);
  });

  test("the R² chart gives every value as text and draws them to scale around zero", async ({ page }) => {
    await page.goto(PATH);
    const chart = page.getByRole("figure", { name: /Redrawn from Table 2 of the paper/ });
    await expect(chart.getByRole("listitem")).toHaveText([
      /XGBoost\s*0\.776/,
      /Random Forest\s*0\.698/,
      /Decision Tree\s*0\.594/,
      /Histogram Gradient Boosting\s*0\.339/,
      /K-Nearest Neighbours\s*0\.011/,
      /SVR\s*-0\.041/,
    ]);
    await expect(chart).toContainText("Linear Regression");
    await expect(chart.locator("li[data-highlight]")).toContainText("XGBoost");
    const bars = await chart.getByTestId("chart-bar").evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON()));
    expect(bars[0].width).toBeGreaterThan(bars[1].width);
    // the negative score sits left of the zero line the others start from
    expect(bars[5].left).toBeLessThan(bars[0].left);
    expect(Math.abs(bars[5].right - bars[0].left)).toBeLessThan(1);
  });

  for (const scheme of ["light", "dark"] as const) {
    test.describe(`axe (${scheme})`, () => {
      test.use({ colorScheme: scheme, ...savedTheme(scheme), contextOptions: { reducedMotion: "reduce" } });

      for (const width of [1280, 390]) {
        test(`@${width}px has no WCAG A/AA violations`, async ({ page }) => {
          await page.setViewportSize({ width, height: 844 });
          await page.goto(PATH);
          await audit(page);
        });
      }
    });
  }
});

test.describe("entrance motion", () => {
  const animation = (el: Element) => {
    const s = getComputedStyle(el);
    return `${s.animationName} ${s.animationDuration} ${s.animationDelay}`;
  };
  const PUBLICATIONS = 'section[aria-labelledby="publications-heading"]';
  // The computed animation name proves nothing: another stylesheet can define keyframes of the same name.
  // So pause the running animation at its start and read what it actually does to the element.
  const firstFrame = (el: Element) => {
    const [a] = el.getAnimations();
    if (!a) return null;
    a.pause();
    a.currentTime = 0;
    const s = getComputedStyle(el);
    const frame = { opacity: Number(s.opacity), y: new DOMMatrix(s.transform).m42 };
    a.finish();
    return frame;
  };

  test("the list page: header on load, cards staggered", async ({ page }) => {
    await page.goto("/en/writing");
    expect(await page.locator("h1").locator("..").evaluate(animation)).toBe("page-enter 0.6s 0s");
    const cards = page.locator("main li");
    expect(await cards.nth(0).evaluate(animation)).toBe("page-enter 0.6s 0s");
    expect(await cards.nth(1).evaluate(animation)).toBe("page-enter 0.6s 0.12s");
  });

  for (const [path, selector, frame] of [
    ["/en/writing", "main header", { opacity: 0.2, y: 30 }],
    ["/en/writing", "main li", { opacity: 0.01, y: 40 }],
    [`/en/writing/${REAL.slug}`, "article header", { opacity: 0.2, y: 30 }],
  ] as const) {
    test(`${selector} on ${path} really starts lower and faded`, async ({ page }) => {
      // long enough that the animation is still there when we look
      await page.addInitScript(() =>
        document.addEventListener("animationstart", (e) => (e.target as Element).getAnimations().forEach((a) => a.pause()), true),
      );
      await page.goto(path);
      expect(await page.locator(selector).first().evaluate(firstFrame)).toEqual(frame);
    });
  }

  test("the publication card reveals on scroll", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 500 });
    await page.goto("/en/writing");
    await page.waitForLoadState("networkidle");
    const wrapper = page.locator(PUBLICATIONS).locator("..");
    await expect(wrapper).toHaveCSS("opacity", "0");
    await page.locator(PUBLICATIONS).scrollIntoViewIfNeeded();
    await expect(wrapper).toHaveCSS("opacity", "1");
  });

  test("an article only animates its header, never the text", async ({ page }) => {
    await page.goto(`/en/writing/${REAL.slug}`);
    expect(await page.locator("article header").evaluate(animation)).toBe("page-enter 0.6s 0s");
    // the title is painted from the first frame, so LCP is not held back
    expect(Number(await page.locator("article header").evaluate((el) => getComputedStyle(el).getPropertyValue("--enter-from")))).toBe(0.2);
    const body = await page.locator("#article-body, #article-body *").evaluateAll((els) =>
      els.filter((el) => getComputedStyle(el).animationName !== "none" || getComputedStyle(el).opacity !== "1").length,
    );
    expect(body).toBe(0);
  });

  test.describe("with reduced motion", () => {
    test.use({ contextOptions: { reducedMotion: "reduce" } });
    test("nothing animates or hides", async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 500 });
      await page.goto("/en/writing");
      await page.waitForLoadState("networkidle");
      expect(await page.locator("main li").nth(1).evaluate(animation)).toMatch(/^none /);
      await expect(page.locator(PUBLICATIONS).locator("..")).toHaveCSS("opacity", "1");
    });
  });

  test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });
    test("the list is visible", async ({ page }) => {
      await page.goto("/en/writing");
      await expect(page.locator(PUBLICATIONS).locator("..")).toHaveCSS("opacity", "1");
      await expect(page.locator("main li").nth(0)).toHaveCSS("opacity", "1");
    });
  });
});
