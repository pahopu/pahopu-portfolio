import { headingId, type Article } from "@/content/writing";
import { getTranslations } from "next-intl/server";

export async function TableOfContents({ article, locale }: { article: Article; locale: string }) {
  const t = await getTranslations({ locale, namespace: "writing" });
  const sections = article.blocks.flatMap((b) => (b.type === "heading" && b.level === 2 ? [b.text] : []));
  if (sections.length === 0) return null;

  return (
    <nav aria-label={t("toc")} className="my-8 rounded-xl border border-border bg-card px-5 py-4">
      <p className="mb-2 text-sm font-bold text-muted-foreground">{t("toc")}</p>
      {/* The headings are the article's own (English) text */}
      <ol lang={article.language} className="space-y-1.5">
        {sections.map((text) => (
          <li key={text}>
            <a
              href={`#${headingId(text)}`}
              className="-mx-2 block rounded-md px-2 py-1 text-[0.95rem] leading-snug text-foreground underline decoration-border underline-offset-4 outline-none hover:text-primary-ink hover:decoration-primary-ink focus-visible:ring-[3px] focus-visible:ring-ring/60"
            >
              {text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
