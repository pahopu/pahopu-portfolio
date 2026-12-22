import { cleanup, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import en from "../../../messages/en.json";
import vi_ from "../../../messages/vi.json";
import { PublishedWritingProvider } from "@/components/providers/published-writing";
import { PublicationCard, PublicationCitation } from "./publication";

// next-intl's Link needs the Next runtime; a plain anchor is enough here
vi.mock("@/i18n/navigation", () => ({
  Link: (props: React.ComponentProps<"a">) => <a {...props} />,
}));

const DOI = "https://doi.org/10.5815/ijitcs.2026.01.07";

const cases = [
  { locale: "en", messages: en, label: "Publication", heading: "Publications", newTab: "(opens in a new tab)", short: "IJITCS (Scopus-indexed) vol. 18", full: "(IJITCS, Scopus-indexed), MECS Press" },
  { locale: "vi", messages: vi_, label: "Công bố khoa học", heading: "Công bố khoa học", newTab: "(mở trong tab mới)", short: "IJITCS (được Scopus lập chỉ mục), tập 18", full: "(IJITCS, được Scopus lập chỉ mục), MECS Press" },
] as const;

describe.each(cases)("publication ($locale)", ({ locale, messages, label, heading, newTab, short, full }) => {
  const wrap = (node: React.ReactNode) =>
    render(
      <NextIntlClientProvider locale={locale} messages={messages}>
        {node}
      </NextIntlClientProvider>,
    );

  const expectDoiLink = () => {
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", DOI);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link).toHaveTextContent(newTab);
  };

  it("cites the paper with the owner emphasised and one DOI link", () => {
    const { container } = wrap(<PublicationCitation />);
    expect(screen.getByText(label)).toBeInTheDocument();
    expect(container.querySelector("strong")).toHaveTextContent("Pham Hoang Phuc");
    expect(container).toHaveTextContent("Bui Quang Phu, Pham Hoang Phuc, Pham The Son");
    expect(container).toHaveTextContent(short);
    expectDoiLink();
  });

  it("shows a card whose title is the DOI link", () => {
    wrap(<PublicationCard />);
    expect(screen.getByRole("heading", { level: 2, name: heading })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent("Car Price Analysis");
    expect(screen.getByRole("article")).toHaveTextContent(`Computer Science ${full}`);
    expectDoiLink();
  });
});

describe("the plain-language write-up link", () => {
  const show = (slugs: string[]) =>
    render(
      <NextIntlClientProvider locale="en" messages={en}>
        <PublishedWritingProvider slugs={slugs}>
          <PublicationCitation />
          <PublicationCard />
        </PublishedWritingProvider>
      </NextIntlClientProvider>,
    );

  it("appears in both places only while the article is published", () => {
    show([]);
    expect(screen.queryByRole("link", { name: "Plain-language write-up" })).toBeNull();
    cleanup();
    show(["car-price-prediction-real-listings"]);
    const links = screen.getAllByRole("link", { name: "Plain-language write-up" });
    expect(links).toHaveLength(2);
    for (const link of links) expect(link.getAttribute("href")).toContain("/writing/car-price-prediction-real-listings");
  });
});
