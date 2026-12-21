import { getTranslations } from "next-intl/server";

export async function DraftBadge() {
  const t = await getTranslations("writing");
  return (
    <span className="inline-flex items-center rounded-full border border-orange-ink bg-orange-ink/10 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-orange-ink">
      {t("draft")}
    </span>
  );
}
