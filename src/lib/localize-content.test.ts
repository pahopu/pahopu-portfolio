import { describe, expect, it } from "vitest";
import { PROJECTS, EXPERIENCE } from "@/constants";
import vi from "../../messages/vi.json";
import { localizeHighlights, localizeProject, slugify } from "./localize-content";

const uvPortal = PROJECTS.find((p) => p.id === "uv-portal")!;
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

describe("localizeHighlights", () => {
  it("replaces only the translated indices and keeps the rest in English", () => {
    const out = localizeHighlights(vi, skg.company, skg.highlights);
    const overrides = vi.experience_content[slugify(skg.company) as "spring-knowledge-global"].highlights;
    expect(out).toHaveLength(skg.highlights.length);
    expect(out[0]).toBe(skg.highlights[0]);
    expect(out[4]).toBe(skg.highlights[4]);
    expect(out[1]).toBe(overrides["1"]);
    expect(out[3]).toBe(overrides["3"]);
  });
});
