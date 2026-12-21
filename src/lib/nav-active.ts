/** Where the navbar is: the home page (section scroll-spy) or the Writing area (route link). */
export type NavPage = "home" | "writing" | "other";

export function navPage(pathname: string, locale: string): NavPage {
  const base = `/${locale}`;
  if (pathname === base || pathname === `${base}/`) return "home";
  const writing = `${base}/writing`;
  if (pathname === writing || pathname.startsWith(`${writing}/`)) return "writing";
  return "other";
}

export type SectionTop = { href: string; top: number };

/**
 * The section the reader is in: the last one whose top has passed 35% of the viewport.
 * Nothing is active while still in the hero, above the first section.
 * At the very bottom the last section wins, even if it is too short to reach the threshold.
 */
export function activeSection(sections: SectionTop[], viewportHeight: number, atBottom: boolean): string {
  if (sections.length === 0) return "";
  if (atBottom) return sections[sections.length - 1].href;
  const threshold = viewportHeight * 0.35;
  let active = "";
  for (const { href, top } of sections) {
    if (top <= threshold) active = href;
  }
  return active;
}
