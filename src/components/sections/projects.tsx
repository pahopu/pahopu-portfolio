"use client";

import { PROJECTS } from "@/constants";
import { motion } from "framer-motion";
import { FolderOpen } from "lucide-react";
import { ProjectCard } from "./projects/project-card";
import { useTranslations } from "next-intl";
import { SectionDecor } from "@/components/shared/section-decor";

/**
 * Grid placement keeps every row full: 2 columns on tablets, 6 on wide screens.
 * Featured project spans the full row, the next three are thirds, and the last two
 * (the academic projects) are halves. An odd trailing card spans both tablet columns.
 */
const THIRDS = 3;
const getPlacement = (project: (typeof PROJECTS)[number], index: number, total: number) => {
  if (project.featured) return "md:col-span-2 lg:col-span-6";
  const position = index - 1; // featured card sits first
  const isLast = index === total - 1;
  const tabletSpan = isLast && position % 2 === 0 ? "md:col-span-2" : "";
  return `${tabletSpan} ${position < THIRDS ? "lg:col-span-2" : "lg:col-span-3"}`.trim();
};

export const Projects = () => {
  const t = useTranslations("projects");

  return (
    <section id="projects" className="relative w-full py-8 md:py-20 overflow-hidden">
      {/* --- BACKGROUND --- */}
      <div className="absolute inset-0 -z-10 bg-background" />
      <div className="dark:hidden absolute -top-32 -right-32 -z-10 w-[600px] h-[600px] bg-[#5B8FE8]/12 blur-[120px] rounded-full pointer-events-none" />
      <div className="dark:hidden absolute -bottom-32 -left-32 -z-10 w-[500px] h-[500px] bg-[#C8E645]/10 blur-[100px] rounded-full pointer-events-none" />
      <div className="dark:hidden absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10 w-[400px] h-[400px] bg-[#FFE566]/8 blur-[100px] rounded-full pointer-events-none" />
      <SectionDecor seed={3} />

      {/* --- CONTAINER --- */}
      <div className="container mx-auto px-4 md:px-6 max-w-6xl relative z-10">
        {/* --- HEADER --- */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-5 text-center md:mb-10"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/15 border border-primary/25 text-primary-ink font-semibold text-sm mb-4">
            <FolderOpen className="h-3.5 w-3.5" /> {t("label")}
          </div>
          <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
            {t("heading")}
          </h2>
          <p className="mt-3 text-muted-foreground text-sm md:mt-4 md:text-lg md:leading-7 max-w-2xl mx-auto">
            {t("subheading")}
          </p>
        </motion.div>

        {/* --- GRID --- */}
        <div className="grid gap-3 md:gap-8 md:grid-cols-2 lg:grid-cols-6" data-testid="projects-grid">
          {PROJECTS.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={index}
              placement={getPlacement(project, index, PROJECTS.length)}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
