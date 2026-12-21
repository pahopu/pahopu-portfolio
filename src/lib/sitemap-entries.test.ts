import type { Article } from "@/content/writing/types";
import { describe, expect, it } from "vitest";
import { buildSitemap } from "./sitemap-entries";

const article = (over: Partial<Article>): Article => ({
  slug: "post",
  title: "t",
  description: "d",
  date: "2026-12-21",
  language: "en",
  published: false,
  blocks: [],
  ...over,
});

const urls = (a: Article[]) => buildSitemap(["en", "vi"], "en", a).map((e) => e.url);

describe("buildSitemap", () => {
  it("lists only the home pages while every article is a draft", () => {
    expect(urls([article({})])).toEqual([
      "https://pahopu-portfolio.vercel.app/en",
      "https://pahopu-portfolio.vercel.app/vi",
    ]);
    expect(urls([])).toHaveLength(2);
  });

  it("adds the Writing list and each published article for both locales", () => {
    const out = urls([article({ published: true }), article({ slug: "draft" })]);
    expect(out).toContain("https://pahopu-portfolio.vercel.app/en/writing");
    expect(out).toContain("https://pahopu-portfolio.vercel.app/vi/writing");
    expect(out).toContain("https://pahopu-portfolio.vercel.app/en/writing/post");
    expect(out).toContain("https://pahopu-portfolio.vercel.app/vi/writing/post");
    expect(out.some((u) => u.includes("/writing/draft"))).toBe(false);
  });
});
