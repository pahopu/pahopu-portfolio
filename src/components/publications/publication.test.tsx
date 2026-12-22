import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it } from "vitest";
import en from "../../../messages/en.json";
import vi_ from "../../../messages/vi.json";
import { PublicationCard, PublicationCitation } from "./publication";

const DOI = "https://doi.org/10.5815/ijitcs.2026.01.07";

const cases = [
  { locale: "en", messages: en, label: "Publication", heading: "Publications", newTab: "(opens in a new tab)" },
  { locale: "vi", messages: vi_, label: "Công bố khoa học", heading: "Công bố khoa học", newTab: "(mở trong tab mới)" },
] as const;

describe.each(cases)("publication ($locale)", ({ locale, messages, label, heading, newTab }) => {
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
    expectDoiLink();
  });

  it("shows a card whose title is the DOI link", () => {
    wrap(<PublicationCard />);
    expect(screen.getByRole("heading", { level: 2, name: heading })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 3 })).toHaveTextContent("Car Price Analysis");
    expectDoiLink();
  });
});
