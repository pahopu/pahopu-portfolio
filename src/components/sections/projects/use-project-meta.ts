import { useLocale, useTranslations } from "next-intl";
import type { ProjectMeta } from "@/constants";
import { formatMonth } from "@/lib/format-date";

/** Translated role/period/status/team facts for a project. */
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
  const roleExtra = meta.roleExtra ? t(`role_${meta.roleExtra}`) : undefined;

  return {
    role,
    roleExtra,
    team,
    period,
    status: t(`status_${meta.status}`),
    stack: meta.stack,
  };
};
