"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PROJECTS } from "@/constants";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { ExternalLink, Eye, Github, GraduationCap, Lock, User } from "lucide-react";
import Link from "next/link";
import { ProjectCaseStudyModal } from "./project-case-study-modal";
import { ProjectImage } from "./project-image";
import { useTranslations } from "next-intl";
import { useLocalizedProject } from "@/lib/localize-content";

const MotionCard = motion(Card);

// CONGBDAY accent colors cycling per card
const CARD_ACCENTS = [
  "hover:border-primary/50 hover:shadow-primary/15",
  "hover:border-[#5B8FE8]/50 hover:shadow-[#5B8FE8]/15",
  "hover:border-[#FFE566]/50 hover:shadow-[#FFE566]/15",
  "hover:border-[#F5B8CC]/50 hover:shadow-[#F5B8CC]/15",
  "hover:border-[#FF8C42]/50 hover:shadow-[#FF8C42]/15",
];

/** Cards stay compact: the strongest highlights and tags only; the rest lives in the case study. */
const MAX_TAGS = { compact: 4, regular: 5 } as const;
const MAX_HIGHLIGHTS = { compact: 1, regular: 2 } as const;

interface ProjectCardProps {
  project: (typeof PROJECTS)[0];
  index: number;
  placement?: string;
  /** Mobile "Show more" state of a collapsible card; undefined for cards that always show. Desktop ignores it. */
  mobile?: "collapsed" | "expanded";
}

export const ProjectCard = ({ project: sourceProject, index, placement, mobile }: ProjectCardProps) => {
  const project = useLocalizedProject(sourceProject);
  const t = useTranslations("projects");
  const accent = CARD_ACCENTS[index % CARD_ACCENTS.length];
  const isAcademic = "academic" in project && project.academic;
  const isPersonal = "personal" in project && project.personal;
  // Work and personal cards (neither featured nor academic) show the least
  const size = !project.featured && !isAcademic ? "compact" : "regular";
  const tags = project.tags.slice(0, MAX_TAGS[size]);
  const hiddenTags = project.tags.length - tags.length;

  const revealed = mobile === "expanded";

  return (
    <MotionCard
      id={`project-${project.id}`}
      initial={{ opacity: 0, y: 50 }}
      // A card revealed by "Show more" must not wait for the scroll reveal to notice it
      animate={revealed ? { opacity: 1, y: 0 } : undefined}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{
        once: true,
        margin: "-50px",
      }}
      transition={{
        duration: 0.5,
        delay: revealed ? 0 : index * 0.1,
        ease: "easeOut",
      }}
      style={{ willChange: "opacity, transform" }}
      data-testid="project-card"
      data-project-id={project.id}
      className={cn(
        "relative flex flex-col h-full overflow-hidden p-0 gap-0 transition-all duration-300 border bg-card hover:shadow-lg",
        accent,
        placement,
        mobile === "collapsed" && "max-md:hidden",
        project.featured ? "lg:grid lg:grid-cols-2 lg:gap-0" : ""
      )}
    >
      {/* --- SECTION: IMAGE --- */}
      <div
        className={cn(
          "relative w-full overflow-hidden bg-muted border-b",
          project.featured
            ? "h-32 md:h-64 lg:h-full lg:border-b-0 lg:border-r"
            : isAcademic
              ? "h-32 md:h-auto md:aspect-video lg:aspect-auto lg:h-48"
              : "h-32 md:h-auto md:aspect-video"
        )}
      >
        <ProjectImage
          id={project.id}
          title={project.title}
          image={project.image}
        />
      </div>

      {/* --- SECTION: DETAILS --- */}
      <div className="flex flex-col flex-1">
        {/* Header */}
        <CardHeader className="pb-1 pt-2.5 max-md:gap-1.5 max-md:px-4 md:pb-2 md:pt-5">
          <div className="flex items-start justify-between gap-2">
            <CardTitle className="text-lg md:text-xl group-hover:text-primary-ink transition-colors">
              {project.title}
            </CardTitle>
            {isAcademic && (
              <Badge variant="secondary" className="gap-1 shrink-0 bg-blue-500/10 text-blue-ink border-blue-500/20 max-md:absolute max-md:top-2 max-md:right-2 max-md:z-10 max-md:bg-card max-md:shadow-sm">
                <GraduationCap className="h-3 w-3" /> {t("academic_badge")}
              </Badge>
            )}
            {isPersonal && (
              <Badge variant="secondary" className="gap-1 shrink-0 max-md:absolute max-md:top-2 max-md:right-2 max-md:z-10 max-md:bg-card max-md:shadow-sm">
                <User className="h-3 w-3" /> {t("personal_badge")}
              </Badge>
            )}
            {project.links.demo === null && project.links.github === null && (
              <Badge variant="secondary" className="gap-1 shrink-0 max-md:absolute max-md:top-2 max-md:right-2 max-md:z-10 max-md:bg-card max-md:shadow-sm">
                <Lock className="h-3 w-3" /> {t("private_badge")}
              </Badge>
            )}
          </div>
          <CardDescription className={cn(!project.featured && "line-clamp-3")}>
            {project.description}
          </CardDescription>
        </CardHeader>

        {/* Content */}
        <CardContent className="flex flex-1 flex-col pb-1.5 max-md:px-4 md:pb-4">
          {project.achievements && (
            <ul className="mb-2 space-y-1 md:mb-3 md:space-y-1.5 text-sm text-muted-foreground">
              {project.achievements.slice(0, MAX_HIGHLIGHTS[size]).map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary-ink shrink-0" />
                  <span className={cn(!project.featured && "line-clamp-2")}>{item}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="flex flex-wrap gap-1.5 mt-auto">
            {tags.map((tag) => (
              <Badge
                key={tag}
                variant="outline"
                className="bg-primary/5 border-primary/20 rounded-full px-2"
              >
                {tag}
              </Badge>
            ))}
            {hiddenTags > 0 && (
              <Badge variant="outline" className="rounded-full border-dashed px-2 text-muted-foreground" title={project.tags.slice(tags.length).join(", ")}>
                +{hiddenTags}
              </Badge>
            )}
          </div>
        </CardContent>

        {/* Footer Actions */}
        <CardFooter className="pt-0 mt-auto pb-2.5 max-md:px-4 md:pb-5">
          <div className="flex flex-wrap gap-2 md:gap-3 w-full pt-1.5 md:pt-3 md:border-t">
            {/* GitHub */}
            {project.links.github && (
              <Button asChild variant="outline" size="sm" className="gap-2">
                <Link href={project.links.github} target="_blank" rel="noopener noreferrer">
                  <Github className="h-4 w-4" /> {t("code")}
                </Link>
              </Button>
            )}

            {project.links.demo && (
              <Button asChild size="sm" className="gap-2">
                <Link href={project.links.demo} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4" /> {t("live_demo")}
                </Link>
              </Button>
            )}

            {sourceProject.caseStudy ? (
              <ProjectCaseStudyModal project={sourceProject}>
                <Button variant="default" size="sm" className="gap-2">
                  <Eye className="h-4 w-4" /> {t("case_study")}
                </Button>
              </ProjectCaseStudyModal>
            ) : (
              project.links.demo === null &&
              project.links.github === null && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-2 cursor-not-allowed opacity-70 px-0 hover:bg-transparent"
                >
                  {t("internal_label")}
                </Button>
              )
            )}
          </div>
        </CardFooter>
      </div>
    </MotionCard>
  );
};
