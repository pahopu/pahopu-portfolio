"use client";

import { StarDeco } from "@/components/shared/album-star";
import { SectionDecor } from "@/components/shared/section-decor";
import { HERO_SOCIALS } from "@/constants";
import { useKonamiCode } from "@/hooks/use-konami-code";
import { cn } from "@/lib/utils";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Code2, Copyright, type LucideIcon } from "lucide-react";
import { Link as LocaleLink } from "@/i18n/navigation";
import Link from "next/link";
import { useTranslations } from "next-intl";

type KonamiKey = { icon: LucideIcon } | { char: string };
const KONAMI_DISPLAY: KonamiKey[] = [
  { icon: ArrowUp }, { icon: ArrowUp },
  { icon: ArrowDown }, { icon: ArrowDown },
  { icon: ArrowLeft }, { icon: ArrowRight },
  { icon: ArrowLeft }, { icon: ArrowRight },
  { char: "B" }, { char: "A" },
];

export const Footer = ({ showWriting = false }: { showWriting?: boolean }) => {
  const t = useTranslations("footer");
  const currentYear = new Date().getFullYear();
  const { step } = useKonamiCode();

  return (
    <footer className="w-full pt-10 pb-8 relative overflow-hidden bg-[#F0F6FF]/80 dark:bg-section-deep/60">
      {/* Top edge gradient */}
      <div className="absolute top-0 left-0 w-full h-px bg-linear-to-r from-transparent via-primary/40 to-transparent" />

      {/* Background blobs (day only; night gets stardust + moon-glow instead) */}
      <div className="dark:hidden absolute top-0 left-1/4 w-64 h-64 bg-[#5B8FE8]/8 rounded-full blur-[80px] -z-10" />
      <div className="dark:hidden absolute bottom-0 right-1/4 w-64 h-64 bg-primary/8 rounded-full blur-[80px] -z-10" />
      <SectionDecor seed={6} stars={2} constellation={false} sparkles={false} />

      <div className="container px-4 md:px-6 mx-auto relative z-10">

        {/* ── Branding mark ── */}
        <div className="flex flex-col items-center gap-2 mb-6">
          <div className="flex items-center gap-2.5">
            <StarDeco className="w-4 h-4 text-[#FFE566] dark:text-primary opacity-90" />
            <span
              className="font-bold text-xl tracking-tight text-foreground"
              style={{ fontFamily: "var(--font-fredoka)" }}
            >
              pahopu
            </span>
            <StarDeco className="w-4 h-4 text-[#FFE566] dark:text-primary opacity-90" />
          </div>
          <p className="text-xs text-muted-foreground dark:hidden">{t("caption_light")}</p>
          <p className="text-xs text-muted-foreground hidden dark:block">{t("caption_dark")}</p>
        </div>

        {/* ── Konami code hint ── */}
        <div className="flex items-center justify-center gap-0.5 mb-6 select-none" aria-hidden>
          {KONAMI_DISPLAY.map((key, i) => (
            <span
              key={i}
              className={cn(
                "w-6 h-6 flex items-center justify-center rounded-md border transition-all duration-200",
                i < step
                  ? "text-primary-ink bg-primary/15 border-primary/30 shadow-sm shadow-primary/20"
                  : "text-muted-foreground border-muted-foreground/20"
              )}
            >
              {"icon" in key
                ? <key.icon className="w-3 h-3" />
                : <span className="text-xs font-bold">{key.char}</span>
              }
            </span>
          ))}
        </div>

        {/* ── Bottom row ── */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 md:gap-0 pt-4 border-t border-border/40">
          {/* Copyright */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Copyright className="w-4 h-4" />
            <span className="font-medium">{currentYear} {t("full_name")}</span>
            <span className="hidden sm:block h-4 w-px bg-border" aria-hidden />
            <span className="hidden sm:inline">{t("rights")}</span>
          </div>

          {/* Built-with badge */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-card border border-primary/20 shadow-sm backdrop-blur-sm transition-all hover:border-primary/40">
            <Code2 className="w-3.5 h-3.5 text-primary-ink" />
            <span className="text-xs font-medium text-foreground/70">
              {t("built_with")}
            </span>
          </div>

          {/* Social links */}
          <div className="flex items-center gap-3">
            {showWriting && (
              <LocaleLink
                href="/writing"
                className="select-none flex min-h-11 items-center rounded-md px-2 text-sm font-medium text-muted-foreground outline-none transition-colors hover:text-primary-ink focus-visible:ring-[3px] focus-visible:ring-ring/60"
              >
                {t("writing")}
              </LocaleLink>
            )}
            {HERO_SOCIALS.map((social, index) => (
              <Link
                key={index}
                href={social.href}
                target="_blank"
                aria-label={social.label}
                className="select-none flex size-11 items-center justify-center rounded-full hover:bg-primary/10 text-muted-foreground hover:text-primary-ink transition-all duration-300 hover:scale-110"
              >
                <social.icon className="w-5 h-5" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};
