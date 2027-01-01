/* eslint-disable @next/next/no-img-element -- pictures already sized for it */
import patch from "@/assets/hero-day/day-patch.webp";
import plane from "@/assets/hero-day/day-plane.webp";
import boat from "@/assets/hero-night/boat.webp";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { StaticImageData } from "next/image";
import { getTranslations } from "next-intl/server";

/* Painted for the heroes. Lazy, so that a theme never loads the other one's picture. */
const Painted = ({ of, className }: { of: StaticImageData; className?: string }) => (
  <img src={of.src} width={of.width} height={of.height} alt="" loading="lazy" className={cn("pointer-events-none h-auto select-none", className)} />
);

export default async function NotFound() {
  const t = await getTranslations("not_found");

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center text-center gap-6 px-6 py-16">
      {/* The plane over a patch of its bay in CONGBDAY (light), the lantern boat in CONGB812 (dark) */}
      <div className="relative dark:hidden" aria-hidden>
        <Painted of={patch} className="w-72" />
        <div className="plane-drift absolute left-[17%] top-[15%] w-[66%]"><Painted of={plane} className="w-full" /></div>
      </div>
      <div className="boat-drift hidden dark:block" aria-hidden><Painted of={boat} className="w-60" /></div>
      <p className="text-6xl font-bold text-primary-ink" style={{ fontFamily: "var(--font-fredoka)" }}>404</p>
      <h1 className="text-3xl md:text-4xl font-bold">{t("title")}</h1>
      <p className="max-w-md text-muted-foreground">{t("body")}</p>
      <Link href="/" className={cn(buttonVariants({ size: "lg" }), "rounded-full font-bold bg-cta text-cta-foreground hover:bg-cta-hover")}>
        {t("cta")}
      </Link>
    </div>
  );
}
