import { describe, expect, it } from "vitest";
import { activeSection, navPage } from "./nav-active";

describe("navPage", () => {
  it.each([
    ["/en", "home"],
    ["/en/", "home"],
    ["/en/writing", "writing"],
    ["/en/writing/some-article", "writing"],
    ["/en/writing-room", "other"],
    ["/vi/writing", "other"],
  ])("%s is %s for en", (path, page) => {
    expect(navPage(path, "en")).toBe(page);
  });

  it("follows the locale", () => {
    expect(navPage("/vi", "vi")).toBe("home");
    expect(navPage("/vi/writing/x", "vi")).toBe("writing");
  });
});

describe("activeSection", () => {
  const at = (...tops: number[]) =>
    ["#about", "#skills", "#projects", "#experience", "#contact"].map((href, i) => ({ href, top: tops[i] }));
  const VH = 1000; // threshold at 350

  it("has no active item in the hero", () => {
    expect(activeSection(at(700, 1400, 2200, 3000, 3800), VH, false)).toBe("");
  });

  it("switches exactly at the 35% line", () => {
    expect(activeSection(at(351, 1400, 2200, 3000, 3800), VH, false)).toBe("");
    expect(activeSection(at(350, 1400, 2200, 3000, 3800), VH, false)).toBe("#about");
    expect(activeSection(at(-900, 351, 1200, 2000, 2800), VH, false)).toBe("#about");
    expect(activeSection(at(-900, 350, 1200, 2000, 2800), VH, false)).toBe("#skills");
  });

  it("keeps the last passed section through the middle of the page", () => {
    expect(activeSection(at(-3000, -2200, -600, 400, 1200), VH, false)).toBe("#projects");
  });

  it("activates the last section at the bottom even when it is short", () => {
    expect(activeSection(at(-3000, -2200, -1400, -600, 600), VH, false)).toBe("#experience");
    expect(activeSection(at(-3000, -2200, -1400, -600, 600), VH, true)).toBe("#contact");
  });

  it("returns nothing when no section exists", () => {
    expect(activeSection([], VH, true)).toBe("");
  });
});
