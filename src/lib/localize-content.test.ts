import { describe, expect, it } from "vitest";
import { PROJECTS, EXPERIENCE } from "@/constants";
import vi from "../../messages/vi.json";
import { localizeHighlights, localizeProject } from "./localize-content";

type ProjectOverrideShape = {
  achievements: string[];
  caseStudy: {
    diagram: { nodes: (string | { label: string; sub?: string })[] };
    modules: { star: { action: string[] } }[];
  };
};

const uvPortal = PROJECTS.find((p) => p.id === "uv-portal") as Extract<(typeof PROJECTS)[number], { caseStudy: object }>;
const skg = EXPERIENCE.find((e) => e.company === "Spring Knowledge Global")!;

describe("localizeProject", () => {
  it("returns the project untouched without an override", () => {
    expect(localizeProject(uvPortal, undefined)).toBe(uvPortal);
  });

  it("overlays Vietnamese text while keeping structure and tags", () => {
    const localized = localizeProject(uvPortal, vi.project_content["uv-portal"]);
    expect(localized.title).toBe(vi.project_content["uv-portal"].title);
    expect(localized.tags).toEqual(uvPortal.tags);
    expect(localized.caseStudy.modules.map((m) => m.id)).toEqual(
      uvPortal.caseStudy.modules.map((m) => m.id)
    );
  });

  it("keeps EN and VI in step: same list lengths for every translated field", () => {
    const vp = vi.project_content["uv-portal"];
    expect(vp.achievements).toHaveLength(uvPortal.achievements.length);
    expect(vp.caseStudy.diagram.nodes).toHaveLength(uvPortal.caseStudy.diagram!.nodes.length);
    expect(vp.caseStudy.modules).toHaveLength(uvPortal.caseStudy.modules.length);
    vp.caseStudy.modules.forEach((m, i) =>
      expect(m.star.action).toHaveLength(uvPortal.caseStudy.modules[i].star.action.length)
    );
  });
});

describe("Vietnamese coverage", () => {
  const viProjects = vi.project_content as unknown as Record<string, ProjectOverrideShape>;

  it.each(PROJECTS.map((p) => p.id))("%s has a Vietnamese entry in step with English", (id) => {
    const en = PROJECTS.find((p) => p.id === id)!;
    const vp = viProjects[id];
    expect(vp, `missing project_content.${id}`).toBeDefined();
    expect(vp.achievements).toHaveLength(en.achievements.length);
    // Short cards (the portfolio itself) have no case study to translate
    if (!en.caseStudy) return;
    const nodes = vp.caseStudy.diagram.nodes;
    expect(nodes).toHaveLength(en.caseStudy.diagram!.nodes.length);
    nodes.forEach((node, i) => {
      const enNode: { label: string; sub?: string } = en.caseStudy.diagram!.nodes[i];
      const viHasSub = typeof node !== "string" && node.sub !== undefined;
      expect(viHasSub).toBe(enNode.sub !== undefined);
    });
    expect(vp.caseStudy.modules).toHaveLength(en.caseStudy.modules.length);
    vp.caseStudy.modules.forEach((m, i) =>
      expect(m.star.action).toHaveLength(en.caseStudy.modules[i].star.action.length)
    );
  });

  it.each(EXPERIENCE.map((e) => e.company))("%s highlights are all translated", (company) => {
    const job = EXPERIENCE.find((e) => e.company === company)!;
    const out = localizeHighlights(vi, company, job.highlights);
    expect(out).toHaveLength(job.highlights.length);
    out.forEach((text, i) => expect(text, `${company} #${i}`).not.toBe(job.highlights[i]));
  });

  it("uses 'đoạn' rather than 'mảnh' for pieces of text", () => {
    expect(JSON.stringify(vi.project_content)).not.toContain("mảnh");
  });
});

describe("localizeHighlights", () => {
  it("replaces only the translated indices and keeps the rest in English", () => {
    const messages = { experience_content: { "spring-knowledge-global": { highlights: { "1": "một", "3": "ba" } } } };
    const out = localizeHighlights(messages, skg.company, skg.highlights);
    expect(out).toHaveLength(skg.highlights.length);
    expect(out[0]).toBe(skg.highlights[0]);
    expect(out[1]).toBe("một");
    expect(out[2]).toBe(skg.highlights[2]);
    expect(out[3]).toBe("ba");
  });

  it("returns the English highlights when the company has no translation", () => {
    expect(localizeHighlights({}, skg.company, skg.highlights)).toEqual(skg.highlights);
  });
});
