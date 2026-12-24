import { ArticleBody } from "@/components/writing/article-body";
import { ArticleMeta } from "@/components/writing/article-meta";
import { DraftBadge } from "@/components/writing/draft-badge";
import { TableOfContents } from "@/components/writing/table-of-contents";
import { Footer } from "@/components/shared/footer";
import { findVisibleArticle, localizeArticle, ARTICLES, draftsAllowed, showWritingInNav, visibleNow } from "@/content/writing";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { buildArticleJsonLd, SITE_URL, serializeJsonLd } from "@/lib/structured-data";
import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ locale: string; slug: string }> };

const resolve = (slug: string, locale: string) => {
  const article = findVisibleArticle(ARTICLES, slug, draftsAllowed());
  return article && localizeArticle(article, locale);
};

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => visibleNow().map((a) => ({ locale, slug: a.slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const article = resolve(slug, locale);
  if (!article) return {};
  const seo = await getTranslations({ locale, namespace: "seo" });
  const url = `${SITE_URL}/${locale}/writing/${article.slug}`;
  const images = [{ url: `/${locale}/opengraph-image`, width: 1200, height: 630, alt: seo("og_image_alt") }];
  return {
    title: article.title,
    description: article.description,
    alternates: {
      canonical: url,
      languages: Object.fromEntries(routing.locales.map((l) => [l, `${SITE_URL}/${l}/writing/${article.slug}`])),
    },
    // A draft preview is never indexed
    robots: { index: article.published, follow: article.published },
    openGraph: {
      type: "article",
      url,
      title: article.title,
      description: article.description,
      siteName: "pahopu",
      locale: locale === "vi" ? "vi_VN" : "en_US",
      publishedTime: article.published ? article.date : undefined,
      images,
    },
    twitter: { card: "summary_large_image", title: article.title, description: article.description, images },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const article = resolve(slug, locale);
  if (!article) notFound();

  const t = await getTranslations({ locale, namespace: "writing" });
  const jsonLd = buildArticleJsonLd(article, locale);

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col">
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />}
      <div className="container mx-auto w-full flex-1 px-4 py-10 md:py-14">
        <div className="mx-auto max-w-[68ch]">
          <Link
            href="/writing"
            className="-ml-2 inline-flex min-h-11 items-center gap-2 rounded-full px-2 text-sm font-bold text-primary-ink outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/60"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            {t("back")}
          </Link>

          <article className="mt-4">
            <header className="enter enter-header">
              {!article.published && (
                <div className="mb-4 flex flex-wrap items-center gap-3">
                  <DraftBadge />
                  <span className="text-sm text-muted-foreground">{t("draft_note")}</span>
                </div>
              )}
              <h1 lang={article.language} className="text-3xl font-bold leading-tight [font-kerning:none] md:text-5xl md:leading-[1.15]">
                {article.title}
              </h1>
              <div className="mt-5">
                <ArticleMeta article={article} locale={locale} />
              </div>
              {locale !== article.language && (
                <p className="mt-5 rounded-xl border border-border bg-muted px-4 py-3 text-sm text-foreground">
                  {t("english_only_note")}
                </p>
              )}
            </header>

            <a
              href="#article-body"
              className="sr-only rounded-full bg-cta px-4 py-2 text-sm font-bold text-cta-foreground outline-none focus:not-sr-only focus:mt-6 focus:inline-block focus-visible:ring-[3px] focus-visible:ring-ring/60"
            >
              {t("skip_to_article")}
            </a>

            <TableOfContents article={article} locale={locale} />

            <div id="article-body" lang={article.language} className="scroll-mt-24 text-[1.0625rem] leading-[1.7]">
              <ArticleBody blocks={article.blocks} id={article.slug} />
            </div>
          </article>
        </div>
      </div>
      <Footer showWriting={showWritingInNav()} />
    </div>
  );
}
