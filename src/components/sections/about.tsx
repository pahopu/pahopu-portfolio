"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { HERO_ANIMATION } from "@/constants";
import { motion } from "framer-motion";
import {
  Award,
  Briefcase,
  GraduationCap,
  Rocket,
  Sparkles,
  UserRound,
  Users,
} from "lucide-react";
import { PublicationCitation } from "@/components/publications/publication";
import { SectionDecor } from "@/components/shared/section-decor";
import { useTranslations } from "next-intl";

const MotionCard = motion(Card);

export const About = () => {
  const t = useTranslations("about");

  return (
    <section id="about" className="relative w-full py-16 md:py-20 overflow-hidden">
      <div className="absolute inset-0 bg-[#F0F6FF]/60 dark:bg-section-deep/30" />
      <div className="dark:hidden absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[600px] bg-[#5B8FE8]/8 rounded-full blur-[150px] -z-10" />
      <div className="dark:hidden absolute top-0 right-0 w-[400px] h-[400px] bg-primary/6 rounded-full blur-[100px] -z-10" />
      <div className="dark:hidden absolute bottom-0 left-0 w-[300px] h-[300px] bg-[#F5B8CC]/8 rounded-full blur-[80px] -z-10" />
      <SectionDecor seed={1} />

      <div className="container px-4 md:px-6 mx-auto max-w-6xl relative z-10">
        {/* Section header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/15 border border-primary/25 text-primary-ink font-semibold text-sm mb-3">
            <UserRound className="h-3.5 w-3.5" /> {t("label")}
          </div>
          <h2 className="text-4xl font-bold sm:text-5xl">{t("heading")}</h2>
          <p className="mt-3 text-muted-foreground max-w-xl mx-auto">{t("subheading")}</p>
        </div>

        <motion.div
          variants={HERO_ANIMATION.container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
          className="flex flex-col gap-5"
        >
          {/* ── Bio card (full width) ── */}
          <MotionCard
            variants={HERO_ANIMATION.item}
            className="rounded-3xl relative overflow-hidden border-primary/20 bg-linear-to-br from-primary/5 via-card to-card"
          >

            <CardContent className="relative z-10 p-5 md:p-7">
              {/* Decorative label divider */}
              <div className="flex items-center gap-3 mb-4">
                <div className="h-px flex-1 bg-border" />
                <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-primary-ink">
                  <Sparkles className="h-3 w-3" />
                  {t("mindset_label")}
                </span>
                <div className="h-px flex-1 bg-border" />
              </div>

              {/* Stats strip */}
              <div className="grid grid-cols-3 gap-4 pb-5 mb-5 border-b border-border">
                {/* ERP reach */}
                <div className="flex flex-col items-center text-center gap-2">
                  <span className="p-2 rounded-xl bg-primary/15 text-primary-ink">
                    <Users className="h-5 w-5" />
                  </span>
                  <div className="text-3xl font-extrabold text-primary-ink leading-none">{t("erp_number")}</div>
                  <div className="text-xs text-muted-foreground uppercase tracking-widest leading-tight">{t("erp_label")}</div>
                </div>

                {/* Experience */}
                <div className="flex flex-col items-center text-center gap-2 border-x border-border px-4">
                  <span className="p-2 rounded-xl bg-[#5B8FE8]/15 text-[#5B8FE8]">
                    <Briefcase className="h-5 w-5" />
                  </span>
                  <div className="text-3xl font-extrabold text-[#5B8FE8] leading-none">{t("exp_number")}</div>
                  <div className="text-xs text-muted-foreground uppercase tracking-widest leading-tight">{t("exp_label")}</div>
                </div>

                {/* Projects */}
                <div className="flex flex-col items-center text-center gap-2">
                  <span className="p-2 rounded-xl bg-[#FFE566]/30 text-[#1B2E6E] dark:text-primary-ink">
                    <Rocket className="h-5 w-5" />
                  </span>
                  <div className="text-3xl font-extrabold text-[#1B2E6E] dark:text-primary-ink leading-none">{t("projects_number")}</div>
                  <div className="text-xs text-muted-foreground uppercase tracking-widest leading-tight">{t("projects_label")}</div>
                </div>
              </div>

              {/* Bio text — 2-col on md+ */}
              <div className="grid md:grid-cols-2 gap-4 mb-5">
                <p className="text-muted-foreground leading-relaxed">{t("bio_1")}</p>
                <p className="text-muted-foreground leading-relaxed">{t("bio_2")}</p>
              </div>

              {/* Edu / Awards divider */}
              <div className="flex items-center gap-3 mb-4">
                <div className="h-px flex-1 bg-border" />
                <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                  <GraduationCap className="h-3 w-3" />
                  {t("edu_label")}
                </span>
                <div className="h-px flex-1 bg-border" />
              </div>

              {/* Edu / Awards */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex items-start gap-3 text-sm text-muted-foreground flex-1">
                  <span className="p-1 rounded-md bg-[#5B8FE8]/10 text-[#5B8FE8] shrink-0 mt-0.5">
                    <GraduationCap className="h-3.5 w-3.5" />
                  </span>
                  <span>
                    {t("edu_line")}{" "}
                    <Badge variant="outline" className="ml-1 align-middle rounded-full border-primary/40 text-primary-ink bg-primary/15 text-xs px-2 py-0.5">
                      {t("gpa_badge")}
                    </Badge>
                  </span>
                </div>
                <div className="flex items-start gap-3 text-sm text-muted-foreground flex-1">
                  <span className="p-1 rounded-md bg-[#FFE566]/20 text-[#B8930A] dark:text-primary-ink shrink-0 mt-0.5">
                    <Award className="h-3.5 w-3.5" />
                  </span>
                  <span>{t("awards_line")}</span>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-border">
                <PublicationCitation />
              </div>
            </CardContent>
          </MotionCard>
        </motion.div>
      </div>
    </section>
  );
};
