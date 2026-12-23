"use client";

import { useCallback, useMemo, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight, Clock, GraduationCap, Github, Lock, MessageCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ResponsiveModal } from "@/components/shared/responsive-modal";
import { PROJECTS } from "@/constants";
import { localizeProject, useContentMessages } from "@/lib/localize-content";
import { ProjectCaseStudy } from "./project-case-study";
import { ProjectImage } from "./project-image";
import { useProjectMeta } from "./use-project-meta";

// Only projects with a case study reach the dialog
type Project = Extract<(typeof PROJECTS)[number], { caseStudy: object }>;

const STATUS_ICON = { private: Lock, unreleased: Clock, academic: GraduationCap } as const;

/** Wait until the closing dialog/drawer has released the page (scroll lock, fixed body), then run `action`. */
const afterModalClosed = (action: () => void) => {
  const started = performance.now();
  const check = () => {
    const busy = document.querySelector('[role="dialog"]') || document.body.style.position === "fixed";
    if (!busy || performance.now() - started > 1500) action();
    else requestAnimationFrame(check);
  };
  requestAnimationFrame(check);
};

const scrollToContact = () => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById("contact")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
};

/* The whole illustration as a thumbnail beside the title: the scene's art area is 400x186, so nothing is cropped. */
const Art = ({ project }: { project: Project }) => (
  <div
    aria-hidden
    data-testid="case-study-art"
    className="relative aspect-[400/186] overflow-hidden rounded-xl border [&_.art-chip]:hidden [&_.art-scene]:h-full"
  >
    <ProjectImage id={project.id} title={project.title} image={project.image} />
  </div>
);

const InfoStrip = ({ project }: { project: Project }) => {
  const t = useTranslations("projects");
  const info = useProjectMeta(project);
  const StatusIcon = STATUS_ICON[project.meta.status];

  const fields: { key: string; label: string; value: string; extra?: string; icon?: ReactNode }[] = [];
  if (info.role) fields.push({ key: "role", label: t("meta_role"), value: info.role, extra: info.roleExtra });
  if (info.team) fields.push({ key: "team", label: t("meta_team"), value: info.team });
  fields.push({ key: "period", label: t("meta_period"), value: info.period });
  fields.push({ key: "status", label: t("meta_status"), value: info.status, icon: <StatusIcon className="h-3.5 w-3.5" /> });

  return (
    <dl
      data-testid="case-study-info"
      className="grid grid-cols-2 md:flex md:flex-wrap gap-x-6 gap-y-2 text-sm"
    >
      {fields.map((f) => (
        <div key={f.key} className="min-w-0">
          <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{f.label}</dt>
          <dd className="font-medium">
            <span className="flex items-center gap-1.5">
              {f.icon}
              {f.value}
            </span>
            {f.extra && <span className="block">{f.extra}</span>}
          </dd>
        </div>
      ))}
      <div className="col-span-2 md:col-span-1 min-w-0 md:basis-full">
        <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{t("meta_stack")}</dt>
        <dd className="mt-0.5 flex flex-wrap gap-1.5">
          {info.stack.map((tag) => (
            <Badge key={tag} variant="outline" className="bg-primary/5 border-primary/20 rounded-full px-2">
              {tag}
            </Badge>
          ))}
        </dd>
      </div>
    </dl>
  );
};

/** Previous/next project: an icon button on small screens, icon plus the project name from md up. */
const NavButton = ({
  direction,
  project,
  onSelect,
}: {
  direction: "prev" | "next";
  project: Project;
  onSelect: (id: string) => void;
}) => {
  const t = useTranslations("projects");
  const label = t(direction === "prev" ? "prev_project" : "next_project");
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;
  return (
    <Button
      type="button"
      variant="ghost"
      onClick={() => onSelect(project.id)}
      aria-label={`${label} ${project.title}`}
      data-testid={`case-study-${direction}`}
      className={`size-11 shrink-0 rounded-full border p-0 md:border-transparent md:h-11 md:w-auto md:min-w-0 md:max-w-60 md:gap-2 md:rounded-lg md:px-3 ${
        direction === "prev" ? "md:justify-start md:text-left" : "md:flex-row-reverse md:justify-start md:text-right"
      }`}
    >
      <Icon className="h-5 w-5 shrink-0 md:h-4 md:w-4" aria-hidden />
      <span className="hidden min-w-0 flex-col leading-tight md:flex">
        <span className="text-xs font-normal text-muted-foreground">{label}</span>{" "}
        <span className="truncate text-sm">{project.title}</span>
      </span>
    </Button>
  );
};

interface CaseStudyModalProps {
  project: Project;
  children: ReactNode;
}

/** Case-study dialog for one project; previous/next swap its content without closing it. */
export const ProjectCaseStudyModal = ({ project: opener, children }: CaseStudyModalProps) => {
  const t = useTranslations("projects");
  const messages = useContentMessages();
  const [activeId, setActiveId] = useState(opener.id);

  const projects = useMemo(
    () =>
      PROJECTS.filter((p): p is Project => Boolean(p.caseStudy)).map((p) => localizeProject(p, messages.project_content?.[p.id]) as Project),
    [messages]
  );
  const index = Math.max(0, projects.findIndex((p) => p.id === activeId));
  const project = projects[index];
  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];

  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (open) setActiveId(opener.id);
    },
    [opener.id]
  );

  if (!project.caseStudy) return <>{children}</>;

  return (
    <ResponsiveModal
      title={project.title}
      art={<Art project={project} />}
      meta={<InfoStrip project={project} />}
      content={
        <>
          <p className="sr-only" role="status">
            {t("project_position", { current: index + 1, total: projects.length, title: project.title })}
          </p>
          <ProjectCaseStudy key={project.id} data={project.caseStudy} />
        </>
      }
      closeLabel={t("close")}
      onOpenChange={handleOpenChange}
      className="case-dialog"
      footer={({ close }) => (
        <nav aria-label={t("nav_label")} className="flex items-center gap-2 md:justify-between md:gap-3">
          <div className="md:min-w-0 md:flex-1">
            <NavButton direction="prev" project={prev} onSelect={setActiveId} />
          </div>
          <div className="flex min-w-0 flex-1 gap-2 md:flex-none md:justify-center">
            {project.links.github && (
              <Button asChild variant="outline" className="h-11 flex-1 gap-2 md:h-9 md:flex-none">
                <a href={project.links.github} target="_blank" rel="noopener noreferrer">
                  <Github className="h-4 w-4" /> {t("view_code")}
                </a>
              </Button>
            )}
            <Button
              type="button"
              className="h-11 flex-1 gap-2 md:h-9 md:flex-none"
              onClick={() => {
                close();
                afterModalClosed(scrollToContact);
              }}
            >
              <MessageCircle className="h-4 w-4" /> {t("contact_me")}
            </Button>
          </div>
          <div className="flex justify-end md:min-w-0 md:flex-1">
            <NavButton direction="next" project={next} onSelect={setActiveId} />
          </div>
        </nav>
      )}
    >
      {children}
    </ResponsiveModal>
  );
};
