import { Reveal } from "@/components/shared/reveal";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { localizeArticle, previewArticles, readingTimeMinutes, type Article } from "@/content/writing";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { ArrowRight, PenLine } from "lucide-react";
import { formatDate } from "@/lib/format-date";
import { useLocale, useTranslations } from "next-intl";

const FOCUS_RING =
  "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const ArticleCard = ({ article }: { article: Article }) => {
  const t = useTranslations("writing_preview");
  const readTime = useTranslations("writing");
  const locale = useLocale();
  const date = formatDate(article.date, locale);

  return (
    <Card
      data-testid="writing-preview-card"
      className={cn(
        "relative gap-1.5 p-4 transition-all duration-300 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/15 md:px-6 md:py-5",
        "has-[a:focus-visible]:border-primary-ink has-[a:focus-visible]:ring-[3px] has-[a:focus-visible]:ring-ring/60",
      )}
    >
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-muted-foreground">
        <time dateTime={article.date}>{date}</time>
        <span aria-hidden>·</span>
        <span>{readTime("read_time", { minutes: readingTimeMinutes(article) })}</span>
        <Badge variant="outline" className="ml-1 border-primary/20 bg-primary/5 px-2 text-muted-foreground">
          {t(article.language === "vi" ? "language_chip_vi" : "language_chip")}
        </Badge>
      </p>
      <h3 lang={article.language} className="text-base font-bold leading-snug [font-kerning:none] md:text-lg">
        {article.title}
      </h3>
      <p lang={article.language} className="text-sm leading-relaxed text-foreground/80">
        {article.description}
      </p>
      {/* One link per card: its ::after stretches over the whole card, so the card is the click target */}
      <Link
        href={`/writing/${article.slug}`}
        aria-label={`${t("read")}: ${article.title}`}
        className={cn(
          "mt-0.5 inline-flex w-fit items-center gap-1.5 rounded-md text-sm font-semibold text-primary-ink after:absolute after:inset-0 after:rounded-xl after:content-['']",
          FOCUS_RING,
          "focus-visible:ring-0 focus-visible:ring-offset-0",
        )}
      >
        {t("read")}
        <ArrowRight className="h-4 w-4" aria-hidden />
      </Link>
    </Card>
  );
};

/** Home teaser for the Writing section. Renders nothing until at least one article is published. */
export const WritingPreview = ({ articles = previewArticles() }: { articles?: Article[] }) => {
  const t = useTranslations("writing_preview");
  const locale = useLocale();
  if (articles.length === 0) return null;

  return (
    <section
      id="writing-preview"
      aria-labelledby="writing-preview-heading"
      className="relative w-full py-5 md:py-8"
    >
      <div className="container relative z-10 mx-auto max-w-5xl px-4 md:px-6">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] lg:gap-10">
          <Reveal y={20} className="text-center lg:pt-2 lg:text-left">
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/15 px-4 py-1.5 text-sm font-semibold text-primary-ink">
              <PenLine className="h-3.5 w-3.5" aria-hidden /> {t("label")}
            </div>
            <h2 id="writing-preview-heading" className="text-xl font-bold tracking-tight sm:text-2xl lg:text-3xl">
              {t("heading")}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground md:text-base">{t("intro")}</p>
          </Reveal>

          <div>
            <ul className="space-y-3">
              {articles.map((article, index) => (
                <li key={article.slug}>
                  <Reveal delay={index * 0.12}>
                    <ArticleCard article={localizeArticle(article, locale)} />
                  </Reveal>
                </li>
              ))}
            </ul>
            <Reveal delay={articles.length * 0.12} className="mt-1 text-center lg:text-right">
              <Link
                href="/writing"
                className={cn(
                  "inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-sm font-semibold text-primary-ink underline-offset-4 hover:underline",
                  FOCUS_RING,
                )}
              >
                {t("all")} <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
};
