import { b, c, type Article } from "./types";

/** Test-only draft (see ARTICLES). Never published. */
export const e2eDraftFixture: Article = {
  slug: "e2e-draft-fixture",
  title: "E2E draft fixture: a draft that must stay hidden",
  description: "A draft used by the end-to-end tests to check that unpublished articles stay hidden.",
  date: "2026-01-02",
  language: "en",
  published: false,
  blocks: [
    { type: "paragraph", content: ["Intro with ", b("bold"), " text and a ", c("code-span"), "."] },
    { type: "heading", level: 2, text: "First section" },
    {
      type: "table",
      caption: "A fixture table that is wider than a phone screen",
      headers: ["Name", "Count", "Details"],
      rows: [
        [["One"], ["1"], ["A fairly long cell so the table needs to scroll sideways on a narrow screen."]],
        [["Two"], ["2"], ["Another fairly long cell so the table needs to scroll sideways on a narrow screen."]],
      ],
    },
    { type: "heading", level: 2, text: "Second section" },
    { type: "list", items: [["First item"], ["Second item"]] },
  ],
};
