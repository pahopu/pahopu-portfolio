import { ARTICLES } from "@/content/writing";
import { routing } from "@/i18n/routing";
import { buildSitemap } from "@/lib/sitemap-entries";
import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemap(routing.locales, routing.defaultLocale, ARTICLES);
}
