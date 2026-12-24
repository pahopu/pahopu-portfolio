import { render, screen, within } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import en from "../../../messages/en.json";
import vi_ from "../../../messages/vi.json";
import { previewArticles, type Article } from "@/content/writing";
import { WritingPreview } from "./writing-preview";

// The locale-aware Link needs the app router; a plain anchor keeps the href under test
vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
    <a href={`/en${href}`} {...rest}>
      {children}
    </a>
  ),
}));

const make = (over: Partial<Article>): Article => ({
  slug: "a",
  title: "Title A",
  description: "Description A.",
  date: "2026-01-01",
  language: "en",
  published: true,
  blocks: [{ type: "paragraph", content: ["hello"] }],
  ...over,
});

const renderBlock = (articles: Article[], locale: "en" | "vi" = "en") =>
  render(
    <NextIntlClientProvider locale={locale} messages={locale === "en" ? en : vi_}>
      <WritingPreview articles={articles} />
    </NextIntlClientProvider>,
  );

describe("previewArticles", () => {
  const live = make({ slug: "live", published: true, date: "2026-02-01" });
  const older = make({ slug: "older", published: true, date: "2025-06-01" });
  const draft = make({ slug: "draft", published: false, date: "2026-03-01" });

  it("keeps published articles only, newest first, even when drafts are allowed elsewhere", () => {
    expect(previewArticles([older, draft, live]).map((a) => a.slug)).toEqual(["live", "older"]);
    expect(previewArticles([draft])).toEqual([]);
  });

  it("caps the list at three", () => {
    const many = ["1", "2", "3", "4"].map((n) => make({ slug: n, date: `2026-0${n}-01` }));
    expect(previewArticles(many).map((a) => a.slug)).toEqual(["4", "3", "2"]);
  });
});

describe("WritingPreview", () => {
  it("renders nothing when no article is published", () => {
    const { container } = renderBlock(previewArticles([make({ published: false })]));
    expect(container).toBeEmptyDOMElement();
  });

  it("lists each published article once, with one link per card and a link to all writing", () => {
    const articles = previewArticles([
      make({ slug: "new", title: "New one", date: "2026-02-01" }),
      make({ slug: "old", title: "Old one", date: "2025-01-01" }),
      make({ slug: "draft", title: "Secret draft", published: false }),
    ]);
    const { container } = renderBlock(articles);

    const section = container.querySelector("section#writing-preview");
    expect(section).not.toBeNull();
    expect(screen.getByRole("heading", { level: 2, name: "Notes from my work" })).toBeInTheDocument();
    expect(screen.queryByText("Secret draft")).toBeNull();

    const cards = screen.getAllByTestId("writing-preview-card");
    expect(cards.map((c) => within(c).getByRole("heading", { level: 3 }).textContent)).toEqual(["New one", "Old one"]);
    for (const card of cards) expect(within(card).getAllByRole("link")).toHaveLength(1);
    expect(within(cards[0]).getByRole("link", { name: "Read the article: New one" })).toHaveAttribute(
      "href",
      "/en/writing/new",
    );
    expect(screen.getByRole("link", { name: /All writing/ })).toHaveAttribute("href", "/en/writing");
    expect(within(cards[0]).getByText("English")).toBeInTheDocument();
  });

  it("is localised in Vietnamese and tells the reader the article is in English", () => {
    renderBlock([make({ title: "Bài" })], "vi");
    expect(screen.getByRole("heading", { level: 2, name: "Ghi chép từ công việc" })).toBeInTheDocument();
    expect(screen.getByText("Bài viết bằng tiếng Anh")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Đọc bài viết/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Tất cả bài viết/ })).toBeInTheDocument();
  });

  it("shows a translated article in Vietnamese on /vi, with no 'in English' chip", () => {
    renderBlock([make({ vi: { title: "Tiêu đề", description: "Mô tả.", blocks: [] } })], "vi");
    const card = screen.getByTestId("writing-preview-card");
    expect(within(card).getByRole("heading", { level: 3 })).toHaveTextContent("Tiêu đề");
    expect(within(card).getByRole("heading", { level: 3 })).toHaveAttribute("lang", "vi");
    expect(within(card).getByText("Mô tả.")).toHaveAttribute("lang", "vi");
    expect(within(card).getByText("Tiếng Việt")).toBeInTheDocument();
    expect(screen.queryByText("Bài viết bằng tiếng Anh")).toBeNull();
  });
});
