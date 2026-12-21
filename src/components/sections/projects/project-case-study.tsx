"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowRight,
  Box,
  CheckCircle2,
  Layers,
  LayoutDashboard,
  Lightbulb,
  MapPin,
  Route,
  ShoppingCart,
  Target,
  Users,
  Zap,
} from "lucide-react";
import { useIsArticlePublished } from "@/components/providers/published-writing";
import { Link } from "@/i18n/navigation";
import type { CaseDiagram } from "@/lib/localize-content";
import { CaseStudyDiagram } from "./case-study-diagrams";

/* --- INTERFACES --- */

interface CaseStudyModule {
  id: string;
  name: string;
  icon: string;
  star: {
    situation: string;
    task: string;
    action: string[];
    result?: string;
  };
}

interface CaseStudyProps {
  data: {
    overview: {
      challenge: string;
      solution: string;
      impact: string;
      /** Verified facts shown as a list under the impact sentence. */
      impactPoints?: string[];
    };
    diagram?: CaseDiagram;
    /** "What I would do differently": short lessons, only where the work supports them. */
    lessons?: string[];
    /** Slug of a Writing article about this work; the link shows only once that article is published. */
    writeup?: string;
    modules: CaseStudyModule[];
  };
}

/* --- HELPERS --- */

// Helper: Format text to render bold markdown (**text**)
const formatText = (text: string) => {
  if (!text) return "";
  return text.replace(
    /\*\*(.*?)\*\*/g,
    '<strong class="text-foreground font-semibold">$1</strong>'
  );
};

// Helper: Get dynamic icon based on string name
const getIcon = (name: string) => {
  switch (name) {
    case "LayoutDashboard":
      return <LayoutDashboard className="h-5 w-5" />;
    case "ShoppingCart":
      return <ShoppingCart className="h-5 w-5" />;
    case "Users":
      return <Users className="h-5 w-5" />;
    case "MapPin":
      return <MapPin className="h-5 w-5" />;
    case "Layers":
      return <Layers className="h-5 w-5" />;
    case "Box":
      return <Box className="h-5 w-5" />;
    default:
      return <Box className="h-5 w-5" />;
  }
};

/* --- COMPONENT: MAIN CASE STUDY --- */

const TAB_CLASS =
  "min-h-11 md:min-h-9 py-2 flex-1 basis-[calc(50%-0.25rem)] whitespace-normal text-center leading-tight md:basis-auto md:flex-none md:whitespace-nowrap";

export const ProjectCaseStudy = ({ data }: CaseStudyProps) => {
  const t = useTranslations("projects");
  const [activeTab, setActiveTab] = useState("overview");
  const writeupPublished = useIsArticlePublished(data.writeup);

  // Radix activates a tab on mouse-down and on focus; a bare click event (assistive-tech activation,
  // scripted clicks) would otherwise leave the tab unchanged.
  const select = (value: string) => () => setActiveTab(value);

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full flex flex-col flex-1 min-h-0">
      {/* --- SECTION: TABS NAVIGATION: every tab stays visible, wrapping to a second row on narrow screens --- */}
      <div className="shrink-0 py-3">
        <TabsList
          aria-label={t("dialog_sections")}
          className="flex h-auto w-full flex-wrap justify-start p-1 gap-1"
        >
          <TabsTrigger value="overview" onClick={select("overview")} className={TAB_CLASS}>
            {t("dialog_overview")}
          </TabsTrigger>
          {data.modules?.map((mod) => (
            <TabsTrigger key={mod.id} value={mod.id} onClick={select(mod.id)} className={TAB_CLASS}>
              {mod.name}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      {/* --- SECTION: SCROLLABLE CONTENT --- */}
      <div className="flex-1 min-h-0 overflow-y-auto pb-4 md:pb-5">
        {/* --- TAB CONTENT: OVERVIEW --- */}
        <TabsContent value="overview" className="space-y-6 m-0">
          {/* 1. Challenge Block */}
          <div className="p-4 rounded-lg border border-primary/20 bg-primary/5">
            <h3 className="font-semibold flex items-center gap-2 mb-2 text-primary-ink">
              <Target className="h-4 w-4" /> {t("dialog_challenge")}
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {data.overview.challenge}
            </p>
          </div>

          {/* 2. Solution & Impact Grid */}
          <div className={`grid gap-4 ${data.overview.impactPoints ? "" : "sm:grid-cols-2"}`}>
            <div className="p-4 rounded-lg border bg-card">
              <h3 className="font-semibold mb-2 text-sm flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-primary-ink" /> {t("dialog_solution")}
              </h3>
              <p
                className="text-sm text-muted-foreground"
                dangerouslySetInnerHTML={{
                  __html: formatText(data.overview.solution),
                }}
              />
            </div>
            <div className="p-4 rounded-lg border bg-card">
              <h3 className="font-semibold mb-2 text-sm flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary-ink" /> {t("dialog_impact")}
              </h3>
              <p
                className="text-sm text-muted-foreground"
                dangerouslySetInnerHTML={{
                  __html: formatText(data.overview.impact),
                }}
              />
              {data.overview.impactPoints && (
                <ul className="mt-3 space-y-2">
                  {data.overview.impactPoints.map((point) => (
                    <li key={point} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-primary-ink" />
                      <span dangerouslySetInnerHTML={{ __html: formatText(point) }} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* 3. Architecture Diagram (Conditional Render) */}
          {data.diagram && <CaseStudyDiagram data={data.diagram} />}

          {/* 4. Lessons (only where the work supports them) */}
          {data.lessons && data.lessons.length > 0 && (
            <div className="p-4 rounded-lg border bg-card" data-testid="case-study-lessons">
              <h3 className="font-semibold mb-2 text-sm flex items-center gap-2">
                <Route className="h-4 w-4 text-primary-ink" /> {t("dialog_lessons")}
              </h3>
              <ul className="space-y-2">
                {data.lessons.map((lesson) => (
                  <li key={lesson} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <ArrowRight aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-primary-ink" />
                    <span>{lesson}</span>
                  </li>
                ))}
              </ul>
              {writeupPublished && (
                <Link
                  href={`/writing/${data.writeup}`}
                  data-testid="case-study-writeup"
                  className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-primary-ink underline underline-offset-4 hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background"
                >
                  {t("read_writeup")}
                  <ArrowRight aria-hidden className="h-4 w-4" />
                </Link>
              )}
            </div>
          )}
        </TabsContent>

        {/* --- TAB CONTENT: DYNAMIC MODULES --- */}
        {data.modules?.map((mod) => (
          <TabsContent
            key={mod.id}
            value={mod.id}
            className="space-y-5 animate-in fade-in slide-in-from-bottom-2 motion-reduce:animate-none m-0"
          >
            {/* Module Header */}
            <h3 className="flex items-center gap-2 text-primary-ink font-semibold text-lg border-b pb-2">
              {getIcon(mod.icon)} {mod.name}
            </h3>

            {/* Context / Situation */}
            <div className="bg-muted/40 p-4 rounded-lg border border-border">
              <h4 className="text-sm font-semibold mb-1 flex items-center gap-2">
                <Layers className="h-4 w-4" /> {t("dialog_context")}
              </h4>
              <p className="text-sm text-muted-foreground">
                {mod.star.situation} {mod.star.task}
              </p>
            </div>

            {/* Key Implementations / Actions */}
            <div>
              <h4 className="text-sm font-semibold mb-3">{t("dialog_did")}</h4>
              <ul className="space-y-3">
                {mod.star.action.map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 bg-card p-3 rounded-lg border text-sm text-muted-foreground shadow-sm"
                  >
                    <ArrowRight className="h-4 w-4 text-primary-ink shrink-0 mt-0.5" />
                    <span
                      dangerouslySetInnerHTML={{
                        __html: formatText(item),
                      }}
                    />
                  </li>
                ))}
              </ul>
            </div>

            {/* Outcome / Result: only when the data has one */}
            {mod.star.result && (
              <div className="flex items-start gap-3 bg-green-500/10 p-4 rounded-lg border border-green-500/20">
                <CheckCircle2 className="h-5 w-5 text-green-800 dark:text-green-300 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-green-800 dark:text-green-300 mb-1">
                    {t("dialog_result")}
                  </h4>
                  <p
                    className="text-sm text-muted-foreground"
                    dangerouslySetInnerHTML={{
                      __html: formatText(mod.star.result),
                    }}
                  />
                </div>
              </div>
            )}
          </TabsContent>
        ))}
      </div>
    </Tabs>
  );
};
