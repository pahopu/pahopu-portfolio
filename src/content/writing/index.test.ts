import { describe, expect, it } from "vitest";
import { carPricePaper } from "../publications";
import { e2eDraftFixture } from "./e2e-draft-fixture";
import {
  ARTICLES,
  draftsAllowed,
  findVisibleArticle,
  hasPublishedArticles,
  headingId,
  publishedSlugs,
  readingTimeMinutes,
  visibleArticles,
} from "./index";
import type { Article } from "./types";

const make = (over: Partial<Article>): Article => ({
  slug: "a",
  title: "A",
  description: "d",
  date: "2026-01-01",
  language: "en",
  published: false,
  blocks: [{ type: "paragraph", content: ["hello"] }],
  ...over,
});

describe("draft gating", () => {
  const draft = make({ slug: "draft", published: false });
  const live = make({ slug: "live", published: true, date: "2026-02-01" });

  it("hides unpublished articles from the list when drafts are not allowed", () => {
    expect(visibleArticles([draft], false)).toEqual([]);
    expect(visibleArticles([draft, live], false).map((a) => a.slug)).toEqual(["live"]);
  });

  it("lists only published slugs for links from other pages (a draft is never linked)", () => {
    expect(publishedSlugs([draft, live])).toEqual(["live"]);
    expect(publishedSlugs([draft])).toEqual([]);
  });

  it("shows drafts when drafts are allowed, newest first", () => {
    expect(visibleArticles([draft, live], true).map((a) => a.slug)).toEqual(["live", "draft"]);
  });

  it("does not resolve a draft by slug unless drafts are allowed (-> 404)", () => {
    expect(findVisibleArticle([draft], "draft", false)).toBeUndefined();
    expect(findVisibleArticle([draft], "draft", true)).toBe(draft);
    expect(findVisibleArticle([live], "missing", true)).toBeUndefined();
  });

  it("the nav link depends on published articles only, never on drafts", () => {
    expect(hasPublishedArticles([draft])).toBe(false);
    expect(hasPublishedArticles([draft, live])).toBe(true);
    expect(hasPublishedArticles([])).toBe(false);
  });

  it("allows drafts in dev and with NEXT_PUBLIC_SHOW_DRAFTS=1, never in plain production", () => {
    expect(draftsAllowed({ NODE_ENV: "development" })).toBe(true);
    expect(draftsAllowed({ NODE_ENV: "production" })).toBe(false);
    expect(draftsAllowed({ NODE_ENV: "production", NEXT_PUBLIC_SHOW_DRAFTS: "0" })).toBe(false);
    expect(draftsAllowed({ NODE_ENV: "production", NEXT_PUBLIC_SHOW_DRAFTS: "1" })).toBe(true);
  });
});

describe("shipped articles", () => {
  it("are well formed, with unique slugs and heading ids", () => {
    expect(ARTICLES.length).toBeGreaterThan(0);
    expect(new Set(ARTICLES.map((a) => a.slug)).size).toBe(ARTICLES.length);
    for (const a of ARTICLES) {
      expect(a.language).toBe("en");
      expect(a.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      const ids = a.blocks.flatMap((b) => (b.type === "heading" ? [headingId(b.text)] : []));
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it("ships two published articles, newest first", () => {
    expect(publishedSlugs().sort()).toEqual(["car-price-prediction-real-listings", "screen-reader-testing-webview"]);
    expect(visibleArticles(ARTICLES, false).map((a) => a.slug)).toEqual([
      "car-price-prediction-real-listings",
      "screen-reader-testing-webview",
    ]);
  });

  it("the paper's write-up slug points at a published article", () => {
    expect(publishedSlugs()).toContain(carPricePaper.writeup);
  });

  it("the e2e draft fixture is never published", () => {
    expect(e2eDraftFixture.published).toBe(false);
  });
});

describe("readingTimeMinutes", () => {
  it("rounds up at 200 words per minute and never returns less than one", () => {
    const words = (n: number) => Array.from({ length: n }, () => "w").join(" ");
    expect(readingTimeMinutes(make({ blocks: [] }))).toBe(1);
    expect(readingTimeMinutes(make({ blocks: [{ type: "paragraph", content: [words(200)] }] }))).toBe(1);
    expect(readingTimeMinutes(make({ blocks: [{ type: "paragraph", content: [words(201)] }] }))).toBe(2);
  });

  it("counts words inside runs, lists and tables", () => {
    const article = make({
      blocks: [
        { type: "paragraph", content: ["a ", { text: "b", bold: true }] },
        { type: "list", items: [["c d"]] },
        { type: "table", caption: "e", headers: ["f"], rows: [[["g"]]] },
      ],
    });
    expect(readingTimeMinutes(article)).toBe(1);
  });
});

describe("headingId", () => {
  it("makes stable url-safe ids", () => {
    expect(headingId("1. Shrink the checklist, and write down why")).toBe("1-shrink-the-checklist-and-write-down-why");
    expect(headingId("Very long text: 25,000 characters")).toBe("very-long-text-25-000-characters");
  });
});
