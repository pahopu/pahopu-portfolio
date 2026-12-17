import { describe, expect, it } from "vitest";
import { buildStructuredData, serializeJsonLd } from "./structured-data";

describe("serializeJsonLd", () => {
  it("escapes < so the payload cannot break out of the script tag", () => {
    const out = serializeJsonLd({ a: "</script><script>alert(1)</script><!--" });
    expect(out).not.toContain("<");
    expect(JSON.parse(out)).toEqual({ a: "</script><script>alert(1)</script><!--" });
  });

  it("escapes line/paragraph separators and round-trips", () => {
    const value = { a: "x\u2028y\u2029z" };
    const out = serializeJsonLd(value);
    expect(out).not.toMatch(/[\u2028\u2029]/);
    expect(JSON.parse(out)).toEqual(value);
  });
});

describe("buildStructuredData", () => {
  it.each(["en", "vi"])("describes the person and the %s website", (locale) => {
    const data = buildStructuredData(locale, "desc");
    const person = data["@graph"].find((n) => n["@type"] === "Person");
    const site = data["@graph"].find((n) => n["@type"] === "WebSite");
    expect(person).toMatchObject({
      name: locale === "vi" ? "Phạm Hoàng Phúc" : "Pham Hoang Phuc",
      jobTitle: "Front-End Developer",
      url: "https://pahopu-portfolio.vercel.app",
      sameAs: ["https://github.com/pahopu", "https://www.linkedin.com/in/pahopu"],
    });
    expect(site).toMatchObject({ inLanguage: locale, url: `https://pahopu-portfolio.vercel.app/${locale}` });
  });
});
