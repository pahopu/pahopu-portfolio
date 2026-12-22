"use client";

import { useIsArticlePublished } from "@/components/providers/published-writing";
import { Badge } from "@/components/ui/badge";
import { carPricePaper as paper } from "@/content/publications";
import { Link } from "@/i18n/navigation";
import { ExternalLink, FileText } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Fragment, type ReactNode } from "react";

const DoiLink = ({ children, className }: { children: ReactNode; className?: string }) => {
  const t = useTranslations("publications");
  return (
    <a
      href={paper.href}
      target="_blank"
      rel="noopener noreferrer"
      className={`rounded-sm underline underline-offset-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60 ${className ?? ""}`}
    >
      {children}
      <ExternalLink aria-hidden className="ml-1 inline h-[0.85em] w-[0.85em] align-baseline" />
      <span className="sr-only"> {t("new_tab")}</span>
    </a>
  );
};

/** Link to the article about the paper, only while that article is published. */
const WriteupLink = ({ className }: { className?: string }) => {
  const t = useTranslations("publications");
  return (
    <Link
      href={`/writing/${paper.writeup}`}
      className={`rounded-sm underline underline-offset-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60 ${className ?? ""}`}
    >
      {t("writeup")}
    </Link>
  );
};

const Authors = () =>
  paper.authors.map((name, i) => (
    <Fragment key={name}>
      {i > 0 && ", "}
      {name === paper.owner ? <strong className="font-semibold text-foreground">{name}</strong> : name}
    </Fragment>
  ));

const venue = { volume: paper.volume, issue: paper.issue, pages: paper.pages };

/** Compact entry in the About section's Education & Awards block. */
export const PublicationCitation = () => {
  const t = useTranslations("publications");
  const hasWriteup = useIsArticlePublished(paper.writeup);

  return (
    <div data-testid="about-publication" className="flex items-start gap-3 text-sm text-muted-foreground">
      <span className="p-1 rounded-md bg-primary/15 text-primary-ink shrink-0 mt-0.5">
        <FileText aria-hidden className="h-3.5 w-3.5" />
      </span>
      <div className="min-w-0 space-y-1">
        <p className="text-xs font-bold uppercase tracking-widest text-primary-ink">{t("label")}</p>
        <p>
          <Authors />. <cite lang="en">{paper.title}</cite>.{" "}
          {t("venue_short", { journal: paper.journalShort, ...venue, year: paper.date.slice(0, 4) })}.{" "}
          <DoiLink className="text-primary-ink font-medium whitespace-nowrap">DOI</DoiLink>
          {hasWriteup && (
            <>
              {" · "}
              <WriteupLink className="text-primary-ink font-medium" />
            </>
          )}
        </p>
        <p>{t("contribution")}</p>
      </div>
    </div>
  );
};

/** The Publications subsection of the Writing page. */
export const PublicationCard = () => {
  const t = useTranslations("publications");
  const locale = useLocale();
  const hasWriteup = useIsArticlePublished(paper.writeup);
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(`${paper.date}T00:00:00Z`),
  );

  return (
    <section aria-labelledby="publications-heading" className="mt-14">
      <h2 id="publications-heading" className="text-2xl font-bold md:text-3xl">
        {t("heading")}
      </h2>
      <article className="mt-6 rounded-2xl border border-border bg-card p-6 transition-colors focus-within:border-primary-ink hover:border-primary-ink">
        <Badge variant="outline" className="mb-3 border-primary/40 bg-primary/15 text-primary-ink">
          {t("external")}
        </Badge>
        <h3 className="text-xl font-bold leading-snug [font-kerning:none] md:text-2xl">
          <span lang="en">
            <DoiLink className="decoration-border hover:decoration-primary-ink">{paper.title}</DoiLink>
          </span>
        </h3>
        <p className="mt-3 text-muted-foreground">
          <Authors />
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          {t("venue_full", { journal: paper.journal, short: paper.journalShort, publisher: paper.publisher, ...venue })} ·{" "}
          <time dateTime={paper.date}>{date}</time>
        </p>
        <p className="mt-4 leading-relaxed text-foreground/85">{t("contribution")}</p>
        {hasWriteup && (
          <p className="mt-3">
            <WriteupLink className="inline-flex min-h-11 items-center font-bold text-primary-ink" />
          </p>
        )}
      </article>
    </section>
  );
};
