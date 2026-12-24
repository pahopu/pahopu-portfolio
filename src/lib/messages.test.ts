import { describe, expect, it } from "vitest";
import en from "../../messages/en.json";
import vi_ from "../../messages/vi.json";

const strings = (node: unknown): string[] =>
  typeof node === "string" ? [node] : Object.values(node as object).flatMap(strings);

describe("Vietnamese copy", () => {
  const all = strings(vi_);
  it.each([
    ["the pronoun is mình, not tôi", /(^|[^\p{L}])tôi([^\p{L}]|$)/iu],
    ["months are not written thg", /(^|\s)thg\s/i],
    ["decimals use a comma", /9\.14/],
    ["import and export are translated", /\b(import|export)\b/i],
  ])("%s", (_, banned) => {
    expect(all.filter((s) => banned.test(s))).toEqual([]);
  });
});

it("both languages have the same interface keys", () => {
  const keys = (node: object, prefix = ""): string[] =>
    Object.entries(node).flatMap(([k, v]) => (typeof v === "string" ? [prefix + k] : keys(v, `${prefix}${k}.`)));
  const shared = (o: object) =>
    keys(o).filter((k) => !/^(project_content|experience_content)\./.test(k)).sort();
  expect(shared(vi_)).toEqual(shared(en));
});
