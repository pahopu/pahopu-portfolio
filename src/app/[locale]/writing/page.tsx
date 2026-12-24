import { PublishedWritingProvider } from "@/components/providers/published-writing";
import { PublicationCard } from "@/components/publications/publication";
import { ArticleMeta } from "@/components/writing/article-meta";
import { DraftBadge } from "@/components/writing/draft-badge";
import { Footer } from "@/components/shared/footer";
import { Reveal } from "@/components/shared/reveal";
import { localizeArticle, publishedSlugs, showWritingInNav, visibleNow } from "@/content/writing";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { SITE_URL } from "@/lib/structured-data";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "writing" });
  const articles = visibleNow();
  const hasPublished = articles.some((a) => a.published);
  const seo = await getTranslations({ locale, namespace: "seo" });
  const url = `${SITE_URL}/${locale}/writing`;
  return {
    title: t("seo_title"),
    description: t("seo_description"),
    alternates: {
      canonical: url,
      languages: Object.fromEntries(routing.locales.map((l) => [l, `${SITE_URL}/${l}/writing`])),
    },
    // A page that only previews drafts is for the owner, not for search engines
    robots: { index: hasPublished, follow: hasPublished },
    openGraph: {
      type: "website",
      url,
      title: t("seo_title"),
      description: t("seo_description"),
      siteName: "pahopu",
      locale: locale === "vi" ? "vi_VN" : "en_US",
      images: [{ url: `/${locale}/opengraph-image`, width: 1200, height: 630, alt: seo("og_image_alt") }],
    },
    twitter: {
      card: "summary_large_image",
      title: t("seo_title"),
      description: t("seo_description"),
      images: [{ url: `/${locale}/opengraph-image`, width: 1200, height: 630, alt: seo("og_image_alt") }],
    },
  };
}

export default async function WritingPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const articles = visibleNow().map((a) => localizeArticle(a, locale));
  // Nothing public and no draft preview: the page does not exist
  if (articles.length === 0) notFound();

  const t = await getTranslations({ locale, namespace: "writing" });

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col">
      <div className="container mx-auto w-full flex-1 px-4 py-12 md:py-16">
        <div className="mx-auto max-w-[68ch]">
          <header className="enter enter-header">
            <h1 className="text-4xl font-bold md:text-5xl">{t("list_title")}</h1>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{t("list_description")}</p>
          </header>

          <ul className="mt-10 space-y-6">
            {articles.map((article, index) => (
              <li key={article.slug} className="enter" style={{ "--enter-delay": `${index * 0.12}s` } as CSSProperties}>
                <article className="rounded-2xl border border-border bg-card p-6 transition-colors focus-within:border-primary-ink hover:border-primary-ink">
                  {!article.published && (
                    <div className="mb-3">
                      <DraftBadge />
                    </div>
                  )}
                  <h2 lang={article.language} className="text-xl font-bold leading-snug [font-kerning:none] md:text-2xl">
                    <Link
                      href={`/writing/${article.slug}`}
                      className="rounded-md underline decoration-border underline-offset-4 outline-none hover:decoration-primary-ink focus-visible:ring-[3px] focus-visible:ring-ring/60"
                    >
                      {article.title}
                    </Link>
                  </h2>
                  <p lang={article.language} className="mt-3 leading-relaxed text-foreground/85">
                    {article.description}
                  </p>
                  <div className="mt-4">
                    <ArticleMeta article={article} locale={locale} />
                  </div>
                </article>
              </li>
            ))}
          </ul>

          <PublishedWritingProvider slugs={publishedSlugs()}>
            <Reveal>
              <PublicationCard />
            </Reveal>
          </PublishedWritingProvider>
        </div>
      </div>
      <Footer showWriting={showWritingInNav()} />
    </div>
  );
}
