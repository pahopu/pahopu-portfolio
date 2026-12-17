import { PaperBoat } from "@/components/shared/paper-boat";
import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { getTranslations } from "next-intl/server";

const StarMark = () => (
  <svg viewBox="0 0 24 24" className="w-20 h-20 animate-float" aria-hidden focusable="false">
    <path
      d="M12 2L14.39 8.26L21 9.27L16.5 13.97L17.78 21L12 17.77L6.22 21L7.5 13.97L3 9.27L9.61 8.26Z"
      fill="#FFE566" stroke="#FFE566" strokeWidth="3" strokeLinejoin="round"
    />
  </svg>
);

export default async function NotFound() {
  const t = await getTranslations("not_found");

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center text-center gap-6 px-6 py-16">
      {/* Star in CONGBDAY (light), drifting paper boat in CONGB812 (dark) */}
      <div className="dark:hidden"><StarMark /></div>
      <div className="hidden dark:block boat-drift"><PaperBoat className="w-40 h-auto" /></div>
      <p className="text-6xl font-bold text-primary-ink" style={{ fontFamily: "var(--font-fredoka)" }}>404</p>
      <h1 className="text-3xl md:text-4xl font-bold">{t("title")}</h1>
      <p className="max-w-md text-muted-foreground">{t("body")}</p>
      <Link href="/" className={cn(buttonVariants({ size: "lg" }), "rounded-full font-bold bg-cta text-cta-foreground hover:bg-cta-hover")}>
        {t("cta")}
      </Link>
    </div>
  );
}
