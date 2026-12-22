import { About } from "@/components/sections/about";
import { ContactSection } from "@/components/sections/contact";
import { Experience } from "@/components/sections/experience";
import { Hero } from "@/components/sections/hero";
import { Projects } from "@/components/sections/projects";
import { Skills } from "@/components/sections/skills";
import { WritingPreview } from "@/components/sections/writing-preview";
import { IllustrationDefs } from "@/components/illustrations/defs";
import { PublishedWritingProvider } from "@/components/providers/published-writing";
import { Footer } from "@/components/shared/footer";
import { publishedSlugs, showWritingInNav } from "@/content/writing";
import { setRequestLocale } from "next-intl/server";

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <div className="flex flex-col min-h-screen w-full">
      <IllustrationDefs />
      <main className="flex-1 flex flex-col items-center w-full">
        <Hero />
        <PublishedWritingProvider slugs={publishedSlugs()}>
          <About />
          <Skills />
          <Projects />
        </PublishedWritingProvider>
        <Experience />
        <WritingPreview />
        <ContactSection />
      </main>
      <Footer showWriting={showWritingInNav()} />
    </div>
  );
}
