import type { Article } from "@/content/writing/types";
import type { MetadataRoute } from "next";
import { SITE_URL } from "./structured-data";

/**
 * Sitemap entries. The Writing pages are listed only once an article is published,
 * so drafts (and the list page while it has nothing public) never reach sitemap.xml.
 */
export function buildSitemap(
  locales: readonly string[],
  defaultLocale: string,
  articles: Article[],
  now: Date = new Date(),
): MetadataRoute.Sitemap {
  const languages = (path: string) =>
    Object.fromEntries(locales.map((l) => [l, `${SITE_URL}/${l}${path}`]));
  const published = articles.filter((a) => a.published);

  const home = locales.map((locale) => ({
    url: `${SITE_URL}/${locale}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: locale === defaultLocale ? 1 : 0.8,
    alternates: { languages: languages("") },
  }));

  if (published.length === 0) return home;

  const writing = locales.map((locale) => ({
    url: `${SITE_URL}/${locale}/writing`,
    lastModified: new Date(published.map((a) => a.date).sort().at(-1)!),
    changeFrequency: "monthly" as const,
    priority: 0.6,
    alternates: { languages: languages("/writing") },
  }));

  const posts = published.flatMap((article) =>
    locales.map((locale) => ({
      url: `${SITE_URL}/${locale}/writing/${article.slug}`,
      lastModified: new Date(article.date),
      changeFrequency: "yearly" as const,
      priority: 0.7,
      alternates: { languages: languages(`/writing/${article.slug}`) },
    })),
  );

  return [...home, ...writing, ...posts];
}
