"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowRight,
  Box,
  CheckCircle2,
  Cpu,
  Database,
  Gamepad2,
  Layers,
  LayoutDashboard,
  Lightbulb,
  MapPin,
  RefreshCw,
  Search,
  ShoppingCart,
  Target,
  Users,
  Zap,
} from "lucide-react";

/* --- INTERFACES --- */

interface ArchitectureDiagram {
  type: "hub-spoke" | "pipeline" | "layers";
  title: string;
  nodes: {
    label: string;
    sub?: string;
  }[];
}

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
    };
    diagram?: ArchitectureDiagram;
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

/* --- COMPONENT: DIAGRAM RENDERER --- */

const DiagramRenderer = ({ data }: { data: ArchitectureDiagram }) => {
  /* --- STYLE 1: HUB & SPOKE (ERP) --- */
  if (data.type === "hub-spoke") {
    return (
      <div className="w-full h-48 bg-muted/30 rounded-xl border border-dashed border-primary/20 flex items-center justify-center relative overflow-hidden">
        {/* Background Grid */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] bg-size-[16px_16px]" />

        <div className="flex items-center gap-2 sm:gap-6 z-10 px-4">
          {/* Left/Top Nodes */}
          <div className="flex flex-col gap-2">
            {data.nodes.slice(0, 3).map((node, i) => (
              <Badge
                key={i}
                variant="outline"
                className="bg-background py-1 justify-center min-w-[70px]"
              >
                {node.label}
              </Badge>
            ))}
          </div>

          {/* Connection Lines */}
          <div className="flex flex-col items-center">
            <div className="h-px w-4 sm:w-8 bg-primary/40" />
            <div className="w-2 h-2 rounded-full bg-primary" />
            <div className="h-px w-4 sm:w-8 bg-primary/40" />
          </div>

          {/* Center Core */}
          <div className="p-3 bg-background border rounded-lg shadow-sm text-center min-w-[100px]">
            <span className="text-xs font-bold text-primary-ink block">
              {data.title}
            </span>
            <span className="text-xs text-muted-foreground">
              Core Logic
            </span>
          </div>
        </div>
      </div>
    );
  }

  /* --- STYLE 2: PIPELINE (AI / IMAGE LENS) --- */
  if (data.type === "pipeline") {
    return (
      <div className="w-full py-6 bg-muted/30 rounded-xl border border-dashed border-primary/20 flex flex-col items-center justify-center relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5 bg-[linear-gradient(45deg,#3b82f6_1px,transparent_1px)] bg-size-[12px_12px]" />

        <div className="z-10 flex flex-col sm:flex-row items-center gap-2 overflow-x-auto max-w-full px-4">
          {data.nodes.map((node, i) => (
            <div
              key={i}
              className="flex flex-col sm:flex-row items-center gap-2"
            >
              {/* Node Card */}
              <div className="flex flex-col items-center gap-1 bg-background border p-3 rounded-lg shadow-xs min-w-[100px]">
                <div className="p-1.5 rounded-full bg-primary/10 text-primary-ink">
                  {i === 0 ? (
                    <Search size={16} />
                  ) : i === 1 ? (
                    <Cpu size={16} />
                  ) : i === 2 ? (
                    <Database size={16} />
                  ) : (
                    <CheckCircle2 size={16} />
                  )}
                </div>
                <span className="text-xs font-bold">{node.label}</span>
                <span className="text-xs text-muted-foreground">
                  {node.sub}
                </span>
              </div>

              {/* Arrow Connector */}
              {i < data.nodes.length - 1 && (
                <ArrowRight
                  className="text-muted-foreground/40 rotate-90 sm:rotate-0"
                  size={20}
                />
              )}
            </div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-4 font-mono uppercase tracking-widest">
          {data.title}
        </p>
      </div>
    );
  }

  /* --- STYLE 3: LAYERS (GAME ENGINE / MARIO) --- */
  if (data.type === "layers") {
    return (
      <div className="w-full py-6 bg-muted/30 rounded-xl border border-dashed border-primary/20 flex flex-col items-center justify-center relative overflow-hidden">
        {/* Background Stripes */}
        <div className="absolute inset-0 opacity-5 bg-[linear-gradient(to_bottom,#3b82f6_1px,transparent_1px)] bg-size-[100%_20px]" />

        <div className="z-10 flex flex-col gap-1 w-full max-w-[280px]">
          {data.nodes.map((node, i) => (
            <div
              key={i}
              className="w-full bg-background border border-b-4 border-b-muted border-x-border p-2 rounded-md text-center shadow-xs flex items-center justify-center gap-2 relative top-0 hover:-top-1 transition-all"
            >
              {i === 0 && <Gamepad2 className="w-4 h-4 text-orange-500" />}
              {i === 1 && <RefreshCw className="w-4 h-4 text-blue-500" />}
              {i === 2 && <Cpu className="w-4 h-4 text-green-500" />}
              <div>
                <div className="text-xs font-bold">{node.label}</div>
                <div className="text-xs text-muted-foreground">
                  {node.sub}
                </div>
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground mt-4 font-mono uppercase tracking-widest">
          {data.title}
        </p>
      </div>
    );
  }

  return null;
};

/* --- COMPONENT: MAIN CASE STUDY --- */

const FADE_PX = 28;

/** Tab strip that scrolls sideways on narrow screens: snaps to tabs and fades the edge that has more. */
const useScrollEdges = (deps: unknown[]) => {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: false, end: false });

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const start = el.scrollLeft > 2;
    const end = el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
    setEdges((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [update, ...deps]);

  return { ref, edges, update };
};

export const ProjectCaseStudy = ({ data }: CaseStudyProps) => {
  const t = useTranslations("projects");
  const [activeTab, setActiveTab] = useState("overview");
  const { ref: tabsListRef, edges, update } = useScrollEdges([data.modules.length]);

  useEffect(() => {
    const list = tabsListRef.current;
    if (!list) return;
    const active = list.querySelector('[data-state="active"]') as HTMLElement | null;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    active?.scrollIntoView({ inline: "nearest", block: "nearest", behavior: reduce ? "auto" : "smooth" });
  }, [activeTab, tabsListRef]);

  const fade = (on: boolean) => (on ? `${FADE_PX}px` : "0px");
  const mask =
    edges.start || edges.end
      ? `linear-gradient(to right, transparent 0, #000 ${fade(edges.start)}, #000 calc(100% - ${fade(edges.end)}), transparent 100%)`
      : undefined;

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full flex flex-col flex-1 min-h-0">
      {/* --- SECTION: TABS NAVIGATION --- */}
      <div className="shrink-0 py-3">
        <TabsList
          ref={tabsListRef}
          aria-label={t("dialog_sections")}
          onScroll={update}
          style={{ maskImage: mask, WebkitMaskImage: mask }}
          className="flex w-full h-auto justify-start overflow-x-auto snap-x snap-mandatory scroll-px-8 p-1 gap-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <TabsTrigger value="overview" className="py-2 min-h-11 md:min-h-9 shrink-0 snap-start">
            {t("dialog_overview")}
          </TabsTrigger>
          {data.modules?.map((mod) => (
            <TabsTrigger key={mod.id} value={mod.id} className="py-2 min-h-11 md:min-h-9 shrink-0 snap-start">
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
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-lg border bg-card">
              <h3 className="font-semibold mb-2 text-sm flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-yellow-500" /> {t("dialog_solution")}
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
                <Zap className="h-4 w-4 text-[#5B8FE8]" /> {t("dialog_impact")}
              </h3>
              <p
                className="text-sm text-muted-foreground"
                dangerouslySetInnerHTML={{
                  __html: formatText(data.overview.impact),
                }}
              />
            </div>
          </div>

          {/* 3. Architecture Diagram (Conditional Render) */}
          {data.diagram && <DiagramRenderer data={data.diagram} />}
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
