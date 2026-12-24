/* One place for how dates read per language. Vietnamese is "tháng 5/2024" and "22/12/2026":
   Intl's own forms ("thg 5 2024", "22 tháng 12, 2026") do not read well. */

/** "YYYY-MM" as a month and year; a bare year is returned unchanged. */
export const formatMonth = (value: string, locale: string) => {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  if (!match) return value;
  if (locale === "vi") return `tháng ${Number(match[2])}/${match[1]}`;
  return new Intl.DateTimeFormat(locale, { month: "short", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${value}-01T00:00:00Z`),
  );
};

/** "YYYY-MM-DD" as a full date. */
export const formatDate = (value: string, locale: string) =>
  new Intl.DateTimeFormat(
    locale,
    locale === "vi"
      ? { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" }
      : { dateStyle: "long", timeZone: "UTC" },
  ).format(new Date(`${value}T00:00:00Z`));
