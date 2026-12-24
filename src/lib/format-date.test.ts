import { describe, expect, it } from "vitest";
import { formatDate, formatMonth } from "./format-date";

describe("formatMonth", () => {
  it("writes months the Vietnamese way", () => expect(formatMonth("2024-05", "vi")).toBe("tháng 5/2024"));
  it("keeps the English short month", () => expect(formatMonth("2024-05", "en")).toBe("May 2024"));
  it("leaves a bare year alone", () => expect(formatMonth("2023", "vi")).toBe("2023"));
});

describe("formatDate", () => {
  it("writes Vietnamese dates as dd/mm/yyyy", () => expect(formatDate("2026-12-22", "vi")).toBe("22/12/2026"));
  it("keeps the English long date", () => expect(formatDate("2026-12-22", "en")).toBe("December 22, 2026"));
});
