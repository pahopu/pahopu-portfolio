import { useLocale, useTranslations } from "next-intl";
import type { ProjectMeta } from "@/constants";

const formatMonth = (value: string, locale: string) => {
  if (!/^\d{4}-\d{2}$/.test(value)) return value;
  return new Intl.DateTimeFormat(locale, { month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${value}-01T00:00:00Z`)
  );
};

/** Translated role/period/status/team facts for a project plus the one-line subtitle built from them. */
export const useProjectMeta = ({ meta }: { meta: ProjectMeta }) => {
  const t = useTranslations("projects");
  const locale = useLocale();

  const { start, end } = meta.period;
  const isYear = !start.includes("-");
  const from = formatMonth(start, locale);
  const period = isYear ? from : `${from} – ${end ? formatMonth(end, locale) : t("present")}`;

  const role = meta.role ? t(`role_${meta.role}`) : undefined;
  const team =
    meta.team === undefined ? undefined : meta.team === "solo" ? t("team_solo") : t("team_of", { count: meta.team });
  const lead =
    role ?? (meta.team === "solo" ? t("subtitle_academic_solo") : t("subtitle_academic_team"));

  return {
    role,
    team,
    period,
    status: t(`status_${meta.status}`),
    stack: meta.stack,
    subtitle: [lead, period, meta.stack.join(", ")].join(" · "),
  };
};
