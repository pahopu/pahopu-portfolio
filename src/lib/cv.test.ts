import { describe, expect, it } from "vitest";
import { getCv } from "./cv";

describe("getCv", () => {
  it("serves the English CV for en and unknown locales", () => {
    expect(getCv("en").href).toBe("/files/resume.pdf");
    expect(getCv("fr").href).toBe("/files/resume.pdf");
  });

  it("serves the Vietnamese CV for vi, with a distinct file name", () => {
    expect(getCv("vi").href).toBe("/files/resume-vi.pdf");
    expect(getCv("vi").fileName).not.toBe(getCv("en").fileName);
  });
});
