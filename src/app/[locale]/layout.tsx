import { DeferredWidgets } from "@/components/shared/deferred-widgets";
import { DynamicFavicon } from "@/components/shared/dynamic-favicon";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { Navbar } from "@/components/shared/navbar";
import { ScrollProgress } from "@/components/shared/scroll-progress";
import { showWritingInNav } from "@/content/writing";
import { routing } from "@/i18n/routing";
import { buildStructuredData, fullName, SITE_URL, serializeJsonLd } from "@/lib/structured-data";
import { cn } from "@/lib/utils";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import "../globals.css";

// Self-hosted (OFL) so the build never depends on Google Fonts' CSS response.
const nunito = localFont({
  src: "../fonts/nunito-latin-vietnamese.woff2",
  variable: "--font-nunito",
  weight: "200 1000",
  display: "swap",
});

const geistMono = localFont({
  src: "../fonts/geist-mono-latin.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
  display: "swap",
});

const OG_LOCALE: Record<string, string> = { en: "en_US", vi: "vi_VN" };

// Keeps the canvas dark before any CSS arrives, including the 404 shell that has no <html> attributes.
export const viewport: Viewport = { colorScheme: "dark" };

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "seo" });
  const ogImage = `/${locale}/opengraph-image`;
  const ogLocale = OG_LOCALE[locale] ?? OG_LOCALE.en;
  const alternateLocales = routing.locales
    .filter((l) => l !== locale)
    .map((l) => OG_LOCALE[l] ?? OG_LOCALE.en);

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: t("title"),
      template: "%s | pahopu",
    },
    description: t("description"),
    keywords: [
      "Front-End Developer",
      "Vue 3",
      "React",
      "Next.js",
      "TypeScript",
      "ERP Systems",
      "Portfolio",
      "Pham Hoang Phuc",
      "Phạm Hoàng Phúc",
      "pahopu",
    ],
    authors: [{ name: fullName(locale), url: SITE_URL }],
    creator: fullName(locale),

    alternates: {
      canonical: `${SITE_URL}/${locale}`,
      languages: Object.fromEntries(routing.locales.map((l) => [l, `${SITE_URL}/${l}`])),
    },

    openGraph: {
      type: "website",
      locale: ogLocale,
      alternateLocale: alternateLocales,
      url: SITE_URL,
      title: t("og_title"),
      description: t("og_description"),
      siteName: "pahopu",
      images: [{ url: ogImage, width: 1200, height: 630, alt: t("og_image_alt") }],
    },

    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("twitter_description"),
      images: [{ url: ogImage, width: 1200, height: 630, alt: t("og_image_alt") }],
    },

    // The .ico (sizes "any") comes first so browsers that handle SVG prefer the SVG below it. The SVG
    // is the night one (the default theme); DynamicFavicon then swaps its href to follow the site theme.
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/favicon-dark.svg", type: "image/svg+xml" },
      ],
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    },

    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!routing.locales.includes(locale as "en" | "vi")) {
    notFound();
  }
  setRequestLocale(locale);
  const messages = await getMessages();
  const t = await getTranslations({ locale, namespace: "seo" });
  const jsonLd = serializeJsonLd(buildStructuredData(locale, t("description")));

  return (
    // CONGB812 is the default whatever the OS says, so the server already sends it; next-themes' inline
    // script swaps to a saved CONGBDAY choice before the page content paints.
    <html lang={locale} className="dark" style={{ colorScheme: "dark" }} suppressHydrationWarning>
      <body
        className={cn(
          nunito.variable,
          geistMono.variable,
          "font-sans antialiased bg-background text-foreground"
        )}
      >
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
        <NextIntlClientProvider locale={locale} messages={messages}>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem={false}
            disableTransitionOnChange
          >
            <DynamicFavicon />
            <ScrollProgress />
            <Navbar showWriting={showWritingInNav()} />
            <main className="pt-16 min-h-screen text-foreground">{children}</main>
            <DeferredWidgets />
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
