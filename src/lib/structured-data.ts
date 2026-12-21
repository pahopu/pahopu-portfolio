export const SITE_URL = "https://pahopu-portfolio.vercel.app";

export const FULL_NAME: Record<string, string> = { en: "Pham Hoang Phuc", vi: "Phạm Hoàng Phúc" };
export const fullName = (locale: string) => FULL_NAME[locale] ?? FULL_NAME.en;

const PERSON_ID = `${SITE_URL}/#person`;

// Serialise for an inline <script type="application/ld+json">: "<" is escaped so the data can
// never close the tag or open a comment, and U+2028/2029 stay valid inside JS-ish parsers.
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function buildStructuredData(locale: string, description: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": PERSON_ID,
        name: fullName(locale),
        alternateName: locale === "vi" ? FULL_NAME.en : FULL_NAME.vi,
        jobTitle: "Front-End Developer",
        description,
        url: SITE_URL,
        sameAs: ["https://github.com/pahopu", "https://www.linkedin.com/in/pahopu"],
        knowsAbout: [
          "Vue 3",
          "TypeScript",
          "JavaScript",
          "React",
          "Web accessibility",
          "Screen-reader testing (Android TalkBack, iPhone VoiceOver)",
          "Large front-end systems",
          "ERP and healthcare web applications",
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website-${locale}`,
        name: "pahopu",
        url: `${SITE_URL}/${locale}`,
        inLanguage: locale,
        author: { "@id": PERSON_ID },
      },
    ],
  };
}

/** Article JSON-LD. Returns null for an unpublished article: drafts never enter structured data. */
export function buildArticleJsonLd(
  article: { slug: string; title: string; description: string; date: string; language: string; published: boolean },
  locale: string,
) {
  if (!article.published) return null;
  const url = `${SITE_URL}/${locale}/writing/${article.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline: article.title,
    description: article.description,
    datePublished: article.date,
    dateModified: article.date,
    inLanguage: article.language,
    url,
    mainEntityOfPage: url,
    author: { "@id": PERSON_ID },
    publisher: { "@id": PERSON_ID },
  };
}
