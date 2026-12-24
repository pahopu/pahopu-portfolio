import { useMessages } from "next-intl";

type StarOverride = {
  situation: string;
  task: string;
  action: string[];
  result: string;
};

type Overview = { challenge: string; solution: string; impact: string; impactPoints?: string[] };

type DiagramNode = { label: string; sub?: string; items?: string[] };
type TimelineStep = { label: string; time?: string };
type CompareRow = { label: string; value: number; text: string };

/** Architecture diagram of a case study: the text is translatable, the rest is structure. */
export type CaseDiagram = {
  type: "sites" | "pipeline" | "layers";
  title: string;
  nodes: DiagramNode[];
  /** `sites`: items are lazily loaded modules (dashed boxes) */
  lazyItems?: boolean;
  /** `sites`: shared layers under the sites */
  bases?: { label: string; sub?: string }[];
  note?: string;
  timeline?: { title: string; steps: TimelineStep[] };
  compare?: { title: string; unit: string; rows: CompareRow[] };
};

type DiagramOverride = {
  title?: string;
  note?: string;
  nodes?: (string | Partial<DiagramNode>)[];
  bases?: { label: string; sub?: string }[];
  timeline?: { title?: string; steps?: Partial<TimelineStep>[] };
  compare?: { title?: string; unit?: string; rows?: Partial<CompareRow>[] };
};

type ProjectOverride = {
  title?: string;
  description?: string;
  achievements?: string[];
  tags?: string[];
  /** Replaces the case study's "main stack" list */
  stack?: string[];
  caseStudy?: {
    overview?: Overview;
    diagram?: DiagramOverride;
    lessons?: string[];
    modules?: { name: string; star: StarOverride }[];
  };
};

type LocalizableProject = {
  title: string;
  description: string;
  achievements?: string[];
  tags?: string[];
  meta?: { stack: string[] };
  caseStudy?: {
    overview: Overview;
    diagram?: CaseDiagram;
    lessons?: string[];
    modules: { name: string; star: StarOverride }[];
  };
};

type ContentMessages = {
  project_content?: Record<string, ProjectOverride>;
  experience_content?: Record<string, { highlights?: Record<string, string> }>;
};

/** Per-index overlay of translated fields onto a structural list; a plain string replaces the label. */
const mergeByIndex = <T extends { label: string }>(base: T[], over?: (string | Partial<T>)[]): T[] =>
  base.map((item, i) => {
    const o = over?.[i];
    if (o === undefined) return item;
    return typeof o === "string" ? { ...item, label: o } : { ...item, ...o };
  });

const localizeDiagram = (base: CaseDiagram, o: DiagramOverride): CaseDiagram => ({
  ...base,
  title: o.title ?? base.title,
  note: o.note ?? base.note,
  nodes: mergeByIndex(base.nodes, o.nodes),
  bases: base.bases && mergeByIndex(base.bases, o.bases),
  timeline: base.timeline && {
    ...base.timeline,
    title: o.timeline?.title ?? base.timeline.title,
    steps: mergeByIndex(base.timeline.steps, o.timeline?.steps),
  },
  compare: base.compare && {
    ...base.compare,
    title: o.compare?.title ?? base.compare.title,
    unit: o.compare?.unit ?? base.compare.unit,
    rows: mergeByIndex(base.compare.rows, o.compare?.rows),
  },
});

export const slugify = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/**
 * Overlays translated project text onto the English source in constants.
 * Content without a translation entry keeps its English text.
 */
export const localizeProject = <T extends LocalizableProject>(
  project: T,
  override?: ProjectOverride
): T => {
  if (!override) return project;

  const { caseStudy } = project;
  const caseOverride = override.caseStudy;

  return {
    ...project,
    title: override.title ?? project.title,
    description: override.description ?? project.description,
    achievements: override.achievements ?? project.achievements,
    tags: override.tags ?? project.tags,
    meta: project.meta && override.stack ? { ...project.meta, stack: override.stack } : project.meta,
    caseStudy:
      caseStudy && caseOverride
        ? {
            ...caseStudy,
            overview: caseOverride.overview ?? caseStudy.overview,
            lessons: caseOverride.lessons ?? caseStudy.lessons,
            diagram:
              caseStudy.diagram && caseOverride.diagram
                ? localizeDiagram(caseStudy.diagram, caseOverride.diagram)
                : caseStudy.diagram,
            modules: caseStudy.modules.map((mod, i) => {
              const modOverride = caseOverride.modules?.[i];
              return modOverride
                ? { ...mod, name: modOverride.name, star: modOverride.star }
                : mod;
            }),
          }
        : caseStudy,
  };
};

export const useLocalizedProject = <T extends LocalizableProject & { id: string }>(
  project: T
): T => {
  const messages = useContentMessages();
  return localizeProject(project, messages.project_content?.[project.id]);
};

/** Sparse per-index overrides for experience highlights, keyed by company slug. */
export const localizeHighlights = (
  messages: ContentMessages,
  company: string,
  highlights: string[]
) => {
  const overrides = messages.experience_content?.[slugify(company)]?.highlights;
  return highlights.map((text, i) => overrides?.[String(i)] ?? text);
};

export const useContentMessages = () => useMessages() as ContentMessages;
