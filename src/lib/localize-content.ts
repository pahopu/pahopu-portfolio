import { useMessages } from "next-intl";

type StarOverride = {
  situation: string;
  task: string;
  action: string[];
  result: string;
};

type ProjectOverride = {
  title?: string;
  description?: string;
  achievements?: string[];
  caseStudy?: {
    overview?: { challenge: string; solution: string; impact: string };
    diagram?: { title?: string; nodes?: (string | { label: string; sub?: string })[] };
    modules?: { name: string; star: StarOverride }[];
  };
};

type LocalizableProject = {
  title: string;
  description: string;
  achievements?: string[];
  caseStudy?: {
    overview: { challenge: string; solution: string; impact: string };
    diagram?: { title: string; nodes: { label: string; sub?: string }[] };
    modules: { name: string; star: StarOverride }[];
  };
};

type ContentMessages = {
  project_content?: Record<string, ProjectOverride>;
  experience_content?: Record<string, { highlights?: Record<string, string> }>;
};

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
    caseStudy:
      caseStudy && caseOverride
        ? {
            ...caseStudy,
            overview: caseOverride.overview ?? caseStudy.overview,
            diagram:
              caseStudy.diagram && caseOverride.diagram
                ? {
                    ...caseStudy.diagram,
                    title: caseOverride.diagram.title ?? caseStudy.diagram.title,
                    nodes: caseStudy.diagram.nodes.map((node, i) => {
                      const nodeOverride = caseOverride.diagram?.nodes?.[i];
                      if (nodeOverride === undefined) return node;
                      return typeof nodeOverride === "string"
                        ? { ...node, label: nodeOverride }
                        : { ...node, ...nodeOverride };
                    }),
                  }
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
