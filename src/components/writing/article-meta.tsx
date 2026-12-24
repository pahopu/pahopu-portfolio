import { formatDate } from "@/lib/format-date";
import { readingTimeMinutes, type Article } from "@/content/writing";
import { getTranslations } from "next-intl/server";

/** Date, reading time and language, shared by the list cards and the article header. */
export async function ArticleMeta({ article, locale }: { article: Article; locale: string }) {
  const t = await getTranslations({ locale, namespace: "writing" });
  const date = formatDate(article.date, locale);
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
      <time dateTime={article.date}>{date}</time>
      <span aria-hidden>·</span>
      <span>{t("read_time", { minutes: readingTimeMinutes(article) })}</span>
      <span aria-hidden>·</span>
      <span>{t(article.language === "vi" ? "language_vi" : "language_en")}</span>
    </p>
  );
}
