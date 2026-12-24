"use client";

import { Download, Menu } from "lucide-react";
import { StarDeco } from "@/components/shared/album-star";
import { getCv } from "@/lib/cv";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";

import { ModeToggle } from "@/components/shared/mode-toggle";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { NAV_LINKS } from "@/constants";
import { PALETTES, spawnDecoStar, toEffectTheme } from "@/lib/easter-egg-fx";
import { activeSection as findActiveSection, navPage } from "@/lib/nav-active";
import { cn, prefersReducedMotion } from "@/lib/utils";

// Logo badge: always shows a star, colors transition smoothly with the theme
const LogoBadge = () => (
  <div
    className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 shadow-sm"
    style={{
      backgroundColor: "var(--logo-bg)",
      color: "var(--logo-fg)",
      transition: "background-color 0.5s, color 0.5s",
    }}
  >
    <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden>
      <path
        d="M12 2L14.39 8.26L21 9.27L16.5 13.97L17.78 21L12 17.77L6.22 21L7.5 13.97L3 9.27L9.61 8.26Z"
        fill="currentColor" stroke="currentColor" strokeWidth="3" strokeLinejoin="round"
      />
    </svg>
  </div>
);

export const Navbar = ({ showWriting = false }: { showWriting?: boolean }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("");

  const locale = useLocale();
  const cv = getCv(locale);

  const t = useTranslations("nav");

  // Section links are anchors on the home page; from any other page (Writing) they lead back to it.
  const pathname = usePathname();
  const page = navPage(pathname, locale);
  const isHome = page === "home";
  const sectionHref = (href: string) => (isHome ? href : `/${locale}${href}`);
  const writingHref = `/${locale}/writing`;
  const writingActive = page === "writing";
  // One active item at a time: the route link on Writing pages, the section in view on the home page
  const sectionCurrent = (href: string) => (isHome && activeSection === href ? "location" : undefined);

  // Star colours follow the active theme, read when each star is spawned
  const { resolvedTheme } = useTheme();
  const themeRef = useRef(toEffectTheme(resolvedTheme));
  useEffect(() => {
    themeRef.current = toEffectTheme(resolvedTheme);
  }, [resolvedTheme]);
  const starColor = () => {
    const colors = PALETTES[themeRef.current];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  const switchLocale = () => {
    const next = locale === "en" ? "vi" : "en";
    // Stay on the same page (e.g. a Writing article) in the other language
    const rest = isHome ? "" : window.location.pathname.slice(`/${locale}`.length);
    window.location.href = `/${next}${rest}`;
  };

  // On the home page a section link scrolls smoothly (Next's own hash handling jumps). From any other
  // page, or with reduced motion or a modified click, the normal link navigation lands on the hash.
  const goToSection = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setIsOpen(false);
    if (!isHome || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || prefersReducedMotion()) return;
    const target = document.getElementById(href.slice(1));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.pushState(null, "", href);
  };

  const handleLogoClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isHome) {
      window.location.href = `/${locale}`;
      return;
    }
    const clickX = e.clientX;
    const clickY = e.clientY;
    const reduceMotion = prefersReducedMotion();

    if (!reduceMotion) {
      for (let i = 0; i < 10; i++) {
        setTimeout(() => {
          spawnDecoStar({
            x: clickX + (Math.random() - 0.5) * 60,
            y: clickY + (Math.random() - 0.5) * 30,
            size: 10 + Math.random() * 14,
            color: starColor(),
            animation: "cursor-star 0.75s ease-out forwards",
            ttl: 750,
          });
        }, i * 25);
      }
    }

    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };

  // Active section tracking via scroll position. Only on the home page: elsewhere the sections
  // do not exist, and the navbar outlives route changes, so the effect re-runs with the page.
  useEffect(() => {
    if (!isHome) return;
    const sections = NAV_LINKS
      .map((link) => ({ href: link.href, el: document.getElementById(link.href.slice(1)) }))
      .filter((s): s is { href: string; el: HTMLElement } => s.el !== null);

    const update = () => {
      const { scrollY, innerHeight } = window;
      const atBottom = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
      setActiveSection(
        findActiveSection(
          sections.map(({ href, el }) => ({ href, top: el.getBoundingClientRect().top })),
          innerHeight,
          atBottom,
        ),
      );
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [isHome]);

  /* Cursor / touch star trail — always active */
  useEffect(() => {
    if (prefersReducedMotion()) return;
    let lastTime = 0;

    const spawnStar = (x: number, y: number) => {
      const now = Date.now();
      if (now - lastTime < 55) return;
      lastTime = now;
      spawnDecoStar({
        x,
        y,
        size: 10 + Math.random() * 12,
        color: starColor(),
        animation: "cursor-star 0.75s ease-out forwards",
        ttl: 750,
      });
    };

    const mouseHandler = (e: MouseEvent) => spawnStar(e.clientX, e.clientY);
    const touchHandler = (e: TouchEvent) => {
      Array.from(e.touches).forEach((t) => spawnStar(t.clientX, t.clientY));
    };

    window.addEventListener("mousemove", mouseHandler);
    window.addEventListener("touchmove", touchHandler, { passive: true });
    return () => {
      window.removeEventListener("mousemove", mouseHandler);
      window.removeEventListener("touchmove", touchHandler);
    };
  }, []);

  /* Click anywhere → ring sparkle */
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (prefersReducedMotion()) return;
      const count = 5;
      for (let i = 0; i < count; i++) {
        setTimeout(() => {
          const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
          const radius = 14 + Math.random() * 16;
          spawnDecoStar({
            x: e.clientX + Math.cos(angle) * radius,
            y: e.clientY + Math.sin(angle) * radius,
            size: 8 + Math.random() * 8,
            color: starColor(),
            animation: "cursor-star 0.55s ease-out forwards",
            ttl: 600,
          });
        }, i * 35);
      }
    };
    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, []);

  /* Shake-to-burst easter egg (mobile). Browsers that gate motion sensors behind a permission
     prompt (iOS) simply never fire `devicemotion` here, and we never ask: it works where it works. */
  useEffect(() => {
    let prev = { x: 0, y: 0, z: 0 };
    let lastBurst = 0;

    const handleMotion = (e: DeviceMotionEvent) => {
      const acc = e.accelerationIncludingGravity;
      if (!acc || acc.x == null) return;
      const dx = Math.abs((acc.x ?? 0) - prev.x);
      const dy = Math.abs((acc.y ?? 0) - prev.y);
      const dz = Math.abs((acc.z ?? 0) - prev.z);
      prev = { x: acc.x ?? 0, y: acc.y ?? 0, z: acc.z ?? 0 };

      const now = Date.now();
      if (dx + dy + dz > 30 && now - lastBurst > 1800 && !prefersReducedMotion()) {
        lastBurst = now;
        const count = 22;
        for (let i = 0; i < count; i++) {
          setTimeout(() => {
            spawnDecoStar({
              x: 10 + Math.random() * (window.innerWidth - 20),
              y: 10 + Math.random() * (window.innerHeight - 20),
              size: 14 + Math.random() * 18,
              color: starColor(),
              animation: "cursor-star 1s ease-out forwards",
              ttl: 1000,
              zIndex: 41,
            });
          }, Math.random() * 350);
        }
      }
    };

    window.addEventListener("devicemotion", handleMotion);
    return () => window.removeEventListener("devicemotion", handleMotion);
  }, []);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const logoEl = (
    <span className="flex items-center gap-2 transition-transform hover:scale-105">
      <LogoBadge />
      <span
        className="font-bold text-xl tracking-tight text-foreground"
        style={{ fontFamily: "var(--font-fredoka)" }}
      >
        pahopu
      </span>
    </span>
  );

  return (
    <header
      className={cn(
        "fixed top-0 w-full z-50 transition-all duration-300 border-b bg-background/90 backdrop-blur-md",
        "pr-(--removed-body-scroll-bar-size)",
        isScrolled ? "border-[#5B8FE8]/30 shadow-sm shadow-[#5B8FE8]/10" : "border-transparent shadow-none"
      )}
    >
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo — click to scroll to top + star burst */}
        <div className="relative">
          <button onClick={handleLogoClick} className="select-none outline-none focus-visible:ring-ring/50 focus-visible:ring-[3px] rounded-full cursor-pointer min-h-11 flex items-center" aria-label={t("home_link")}>
            {logoEl}
          </button>
        </div>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-6 xl:gap-8">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={sectionHref(link.href)}
              onClick={(e) => goToSection(e, link.href)}
              aria-current={sectionCurrent(link.href)}
              className={cn(
                "select-none text-sm font-medium transition-colors relative group",
                "after:absolute after:-bottom-0.5 after:left-0 after:h-0.5 after:rounded-full after:bg-primary",
                "after:transition-transform after:duration-300 after:origin-left",
                sectionCurrent(link.href)
                  ? "text-primary-ink after:scale-x-100"
                  : "text-foreground/70 hover:text-primary-ink after:scale-x-0 group-hover:after:scale-x-100"
              )}
            >
              {t(link.key as "about" | "skills" | "projects" | "experience" | "contact")}
            </Link>
          ))}

          {showWriting && (
            <Link
              href={writingHref}
              aria-current={writingActive ? "page" : undefined}
              className={cn(
                "select-none text-sm font-medium transition-colors relative group",
                "after:absolute after:-bottom-0.5 after:left-0 after:h-0.5 after:rounded-full after:bg-primary",
                "after:transition-transform after:duration-300 after:origin-left",
                writingActive
                  ? "text-primary-ink after:scale-x-100"
                  : "text-foreground/70 hover:text-primary-ink after:scale-x-0 group-hover:after:scale-x-100"
              )}
            >
              {t("writing")}
            </Link>
          )}

          <div className="flex items-center gap-4">
            <button
              onClick={switchLocale}
              className="select-none text-xs font-bold px-2.5 py-1 rounded-full border border-border hover:bg-primary/10 hover:border-primary/30 hover:text-primary-ink transition-all cursor-pointer outline-none focus-visible:ring-ring/50 focus-visible:ring-[3px]"
              aria-label={`${locale === "en" ? "VI" : "EN"} — ${t("switch_language")}`}
            >
              {locale === "en" ? "VI" : "EN"}
            </button>
            <ModeToggle />
            <a href={cv.href} download={cv.fileName}>
              <Button size="sm" className="whitespace-nowrap rounded-full bg-cta text-cta-foreground hover:bg-cta-hover border-0 font-bold shadow-sm">
                {t("download_cv")} <Download className="h-4 w-4 ml-2" />
              </Button>
            </a>
          </div>
        </nav>

        {/* Mobile toggle */}
        <div className="flex items-center gap-2 lg:hidden">
          <ModeToggle />
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label={t("open_menu")}>
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>

            <SheetContent side="right" closeLabel={t("close_menu")} className="w-[300px] sm:w-[400px] flex flex-col p-0 gap-0">
              <SheetHeader className="text-left border-b px-6 py-4 relative overflow-hidden bg-[#5B8FE8]/5 dark:bg-section-deep/20">
                <StarDeco className="absolute -top-4 -right-4 w-24 h-24 text-[#FFE566]/15 dark:hidden rotate-12" />
                <StarDeco className="absolute -bottom-5 right-14 w-16 h-16 text-[#FFE566]/10 dark:hidden -rotate-6" />
                <SheetTitle>
                  <span className="flex items-center gap-2">
                    <LogoBadge />
                    <span className="font-bold text-xl" style={{ fontFamily: "var(--font-fredoka)" }}>pahopu</span>
                  </span>
                </SheetTitle>
                <SheetDescription className="sr-only">{t("menu_description")}</SheetDescription>
              </SheetHeader>

              <div className="flex flex-col flex-1 overflow-y-auto">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={sectionHref(link.href)}
                    onClick={(e) => goToSection(e, link.href)}
                    aria-current={sectionCurrent(link.href)}
                    className={cn(
                      "select-none block py-4 px-6 text-lg font-medium hover:text-primary-ink hover:bg-accent/50 hover:pl-8 transition-all border-b border-border/40 last:border-0",
                      sectionCurrent(link.href) ? "text-primary-ink" : "text-foreground/80"
                    )}
                  >
                    {t(link.key as "about" | "skills" | "projects" | "experience" | "contact")}
                  </Link>
                ))}
                {showWriting && (
                  <Link
                    href={writingHref}
                    onClick={() => setIsOpen(false)}
                    aria-current={writingActive ? "page" : undefined}
                    className={cn(
                      "select-none block py-4 px-6 text-lg font-medium hover:text-primary-ink hover:bg-accent/50 hover:pl-8 transition-all border-b border-border/40 last:border-0",
                      writingActive ? "text-primary-ink" : "text-foreground/80"
                    )}
                  >
                    {t("writing")}
                  </Link>
                )}
              </div>

              <div className="mt-auto p-6 border-t flex flex-col gap-3">
                <button
                  onClick={switchLocale}
                  className="select-none w-full text-sm font-bold py-3 rounded-full border border-border hover:bg-primary/10 hover:border-primary/30 hover:text-primary-ink transition-all cursor-pointer outline-none focus-visible:ring-ring/50 focus-visible:ring-[3px]"
                >
                  {t("switch_locale")}
                </button>
                <a href={cv.href} download={cv.fileName} className="w-full block">
                  <Button className="w-full h-12 text-base shadow-md" size="lg">
                    {t("download_cv")} <Download className="h-5 w-5 ml-2" />
                  </Button>
                </a>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};
