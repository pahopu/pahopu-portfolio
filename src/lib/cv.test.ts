import { describe, expect, it } from "vitest";
import { getCv } from "./cv";

describe("getCv", () => {
  it("serves the English CV for en and unknown locales", () => {
    expect(getCv("en").href).toBe("/files/Pham_Hoang_Phuc_CV.pdf");
    expect(getCv("fr").href).toBe("/files/Pham_Hoang_Phuc_CV.pdf");
  });

  it("serves the Vietnamese CV for vi, with a distinct file name", () => {
    expect(getCv("vi").href).toBe("/files/Pham_Hoang_Phuc_CV_VI.pdf");
    expect(getCv("vi").fileName).not.toBe(getCv("en").fileName);
  });
});
