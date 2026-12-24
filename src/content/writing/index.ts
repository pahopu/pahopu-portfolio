import { carPricePredictionRealListings } from "./car-price-prediction-real-listings";
import { e2eDraftFixture } from "./e2e-draft-fixture";
import { screenReaderTestingWebview } from "./screen-reader-testing-webview";
import type { Article } from "./types";

export type { Article, ArticleText, Block, Inline, Run } from "./types";

/** Every article, published or not. Never render this list directly: go through the helpers below. */
export const ARTICLES: Article[] = [
  screenReaderTestingWebview,
  carPricePredictionRealListings,
  // An unpublished article that exists only in the e2e builds (NEXT_PUBLIC_E2E_DRAFT_FIXTURE=1), so the
  // draft gating is tested end to end without depending on which real article happens to be a draft.
  // The literal env read lets the bundler drop it from every other build.
  ...(process.env.NEXT_PUBLIC_E2E_DRAFT_FIXTURE === "1" ? [e2eDraftFixture] : []),
];

/**
 * Drafts are previewable in local dev, or in a build made with NEXT_PUBLIC_SHOW_DRAFTS=1.
 * A normal production build never exposes them.
 */
export function draftsAllowed(
  // Literal `process.env.X` reads so the bundler can inline them; tests pass their own values.
  env: { NODE_ENV?: string; NEXT_PUBLIC_SHOW_DRAFTS?: string } = {
    NODE_ENV: process.env.NODE_ENV,
    NEXT_PUBLIC_SHOW_DRAFTS: process.env.NEXT_PUBLIC_SHOW_DRAFTS,
  },
): boolean {
  return env.NODE_ENV !== "production" || env.NEXT_PUBLIC_SHOW_DRAFTS === "1";
}

export function visibleArticles(articles: Article[], allowDrafts: boolean): Article[] {
  return articles
    .filter((a) => a.published || allowDrafts)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function hasPublishedArticles(articles: Article[]): boolean {
  return articles.some((a) => a.published);
}

export function findVisibleArticle(articles: Article[], slug: string, allowDrafts: boolean): Article | undefined {
  return visibleArticles(articles, allowDrafts).find((a) => a.slug === slug);
}

/** The article as a reader of this locale sees it. */
export function localizeArticle(article: Article, locale: string): Article {
  return locale === "vi" && article.vi ? { ...article, ...article.vi, language: "vi" } : article;
}

const WORDS_PER_MINUTE = 200;

/** Plain text of every block, used for the reading-time estimate. */
export function articleText(article: Pick<Article, "blocks">): string {
  const runs = (items: Array<string | { text: string }>) =>
    items.map((r) => (typeof r === "string" ? r : r.text)).join("");
  return article.blocks
    .map((block) => {
      switch (block.type) {
        case "heading":
          return block.text;
        case "paragraph":
          return runs(block.content);
        case "list":
          return block.items.map(runs).join(" ");
        case "table":
          return [block.caption, ...block.headers, ...block.rows.flat().map(runs)].join(" ");
        case "chart":
          return [block.caption, ...block.data.flatMap((d) => [d.label, d.text]), block.note].join(" ");
      }
    })
    .join(" ");
}

export function readingTimeMinutes(article: Pick<Article, "blocks">): number {
  const words = articleText(article).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
}

export const visibleNow = () => visibleArticles(ARTICLES, draftsAllowed());
export const showWritingInNav = () => hasPublishedArticles(ARTICLES);

/** Slugs of the articles that are published; other pages link to an article only if its slug is in here. */
export function publishedSlugs(articles: Article[] = ARTICLES): string[] {
  return articles.filter((a) => a.published).map((a) => a.slug);
}

/** The home page teaser: published articles only (never a draft, even in dev), newest first, capped. */
export const WRITING_PREVIEW_MAX = 3;
export function previewArticles(articles: Article[] = ARTICLES, max = WRITING_PREVIEW_MAX): Article[] {
  return visibleArticles(
    articles.filter((a) => a.published),
    false,
  ).slice(0, max);
}

export function headingId(text: string): string {
  return text
    .toLowerCase()
    .replace(/đ/g, "d")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
