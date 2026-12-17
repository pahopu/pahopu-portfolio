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

type Project = (typeof PROJECTS)[number];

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

/* The illustration as a slim banner: the scene is scaled to the dialog width and cropped to its middle band. */
const Banner = ({ project }: { project: Project }) => (
  <div aria-hidden className="relative h-20 md:h-28 shrink-0 overflow-hidden border-b" data-testid="case-study-banner">
    <div className="absolute inset-x-0 top-1/2 -translate-y-[46%] aspect-[400/260]">
      <ProjectImage id={project.id} title={project.title} image={project.image} />
    </div>
  </div>
);

const InfoStrip = ({ project }: { project: Project }) => {
  const t = useTranslations("projects");
  const info = useProjectMeta(project);
  const StatusIcon = STATUS_ICON[project.meta.status];

  const fields: { key: string; label: string; value: string; icon?: ReactNode }[] = [];
  if (info.role) fields.push({ key: "role", label: t("meta_role"), value: info.role });
  if (info.team) fields.push({ key: "team", label: t("meta_team"), value: info.team });
  fields.push({ key: "period", label: t("meta_period"), value: info.period });
  fields.push({ key: "status", label: t("meta_status"), value: info.status, icon: <StatusIcon className="h-3.5 w-3.5" /> });

  return (
    <dl
      data-testid="case-study-info"
      className="grid grid-cols-2 md:grid-cols-[auto_auto_auto_1fr] gap-x-6 gap-y-2 text-sm"
    >
      {fields.map((f) => (
        <div key={f.key} className="min-w-0">
          <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{f.label}</dt>
          <dd className="flex items-center gap-1.5 font-medium">
            {f.icon}
            {f.value}
          </dd>
        </div>
      ))}
      <div className="col-span-2 md:col-span-1 min-w-0">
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
      data-testid={`case-study-${direction}`}
      className={`h-11 min-w-0 max-w-full md:max-w-60 gap-2 rounded-lg px-3 ${
        direction === "prev" ? "justify-start text-left" : "flex-row-reverse justify-start text-right"
      }`}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden />
      <span className="min-w-0 flex flex-col leading-tight">
        <span className="text-xs font-normal text-muted-foreground">{label}</span>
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
      PROJECTS.filter((p) => p.caseStudy).map((p) => localizeProject(p, messages.project_content?.[p.id]) as Project),
    [messages]
  );
  const index = Math.max(0, projects.findIndex((p) => p.id === activeId));
  const project = projects[index];
  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  const { subtitle } = useProjectMeta(project);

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
      description={subtitle}
      banner={<Banner project={project} />}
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
        <nav aria-label={t("nav_label")} className="grid grid-cols-2 gap-2 md:flex md:items-center md:justify-between md:gap-3">
          <div className="min-w-0 md:flex-1">
            <NavButton direction="prev" project={prev} onSelect={setActiveId} />
          </div>
          <div className="order-last col-span-2 flex gap-2 md:order-none md:col-span-1 md:justify-center">
            {project.links.github && (
              <Button asChild variant="outline" size="sm" className="flex-1 md:flex-none gap-2">
                <a href={project.links.github} target="_blank" rel="noopener noreferrer">
                  <Github className="h-4 w-4" /> {t("view_code")}
                </a>
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              className="flex-1 md:flex-none gap-2"
              onClick={() => {
                close();
                afterModalClosed(scrollToContact);
              }}
            >
              <MessageCircle className="h-4 w-4" /> {t("contact_me")}
            </Button>
          </div>
          <div className="min-w-0 flex justify-end md:flex-1">
            <NavButton direction="next" project={next} onSelect={setActiveId} />
          </div>
        </nav>
      )}
    >
      {children}
    </ResponsiveModal>
  );
};
