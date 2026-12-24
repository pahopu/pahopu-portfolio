import { useId, type ReactNode } from "react";
import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CaseDiagram } from "@/lib/localize-content";

/* Diagrams are built from real text in the DOM: lists carry the structure for screen readers
   and the lines, arrows and bars are decoration (aria-hidden). Colours come from the theme tokens,
   dashes and numbers carry meaning too, and the only motion (.ill-dash) stops under reduced motion. */

const strokeProps = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Frame shared by every diagram: a titled figure on the dotted paper background. */
const Figure = ({ title, children, className }: { title: string; children: ReactNode; className?: string }) => {
  const id = useId();
  return (
    <figure
      aria-labelledby={id}
      className={cn("relative w-full overflow-hidden rounded-xl border border-dashed border-primary/30 bg-muted/30 p-4 sm:p-5", className)}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-40 bg-[radial-gradient(var(--border)_1px,transparent_1px)] bg-size-[16px_16px]"
      />
      <div className="relative">
        <figcaption id={id} className="mb-4 font-mono [&:lang(vi)]:font-sans text-xs uppercase tracking-widest text-muted-foreground">
          {title}
        </figcaption>
        {children}
      </div>
    </figure>
  );
};

const Arrow = ({ className }: { className?: string }) => (
  <svg aria-hidden focusable="false" viewBox="0 0 24 24" className={cn("size-5 text-primary-ink", className)} {...strokeProps}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

const Note = ({ children }: { children?: string }) =>
  children ? <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{children}</p> : null;

/* ---------- Steps: a numbered pipeline or timeline ---------- */

type Step = { label: string; sub?: string; tag?: string };

/** Numbered steps: one row of cards on wide screens, a stack on narrow ones. */
const StepList = ({ steps }: { steps: Step[] }) => (
  <ol className="flex flex-col gap-6 md:flex-row md:items-stretch md:gap-7">
    {steps.map((step, i) => (
      <li key={i} className="relative flex-1">
        <div className="flex h-full items-start gap-3 rounded-xl border-2 border-border bg-card px-3 py-2.5 md:flex-col md:gap-2">
          <span
            aria-hidden
            className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground"
          >
            {i + 1}
          </span>
          <div className="min-w-0">
            {step.tag && (
              <span className="mb-1 inline-flex items-center gap-1 rounded-full border border-primary-ink px-2 py-0.5 text-xs font-semibold text-primary-ink">
                <Clock aria-hidden className="size-3" />
                {step.tag}
              </span>
            )}
            <p className="text-sm font-semibold leading-snug text-foreground">{step.label}</p>
            {step.sub && <p className="mt-0.5 text-xs leading-snug text-muted-foreground">{step.sub}</p>}
          </div>
        </div>
        {i < steps.length - 1 && (
          <Arrow className="absolute -bottom-[1.4rem] left-1/2 -translate-x-1/2 rotate-90 md:bottom-auto md:left-auto md:-right-6 md:top-1/2 md:-translate-y-1/2 md:translate-x-0 md:rotate-0" />
        )}
      </li>
    ))}
  </ol>
);

const PipelineDiagram = ({ data }: { data: CaseDiagram }) => (
  <Figure title={data.title}>
    <StepList steps={data.nodes} />
    <Note>{data.note}</Note>
  </Figure>
);

const TimelineDiagram = ({ timeline }: { timeline: NonNullable<CaseDiagram["timeline"]> }) => (
  <Figure title={timeline.title}>
    <StepList steps={timeline.steps.map((s) => ({ label: s.label, tag: s.time }))} />
  </Figure>
);

/* ---------- Before / after bars ----------
   The fill is inset inside the track border and both are pills, so the rounded ends stay concentric
   and nothing paints over the outline. */

const CompareBars = ({ compare }: { compare: NonNullable<CaseDiagram["compare"]> }) => {
  const max = Math.max(...compare.rows.map((r) => r.value));
  return (
    <Figure title={compare.title}>
      <ul className="space-y-3">
        {compare.rows.map((row, i) => (
          <li key={row.label} className="grid grid-cols-[4.5rem_1fr] items-center gap-x-3 gap-y-1 sm:grid-cols-[4.5rem_1fr_11rem]">
            <span className="text-sm font-semibold text-foreground">{row.label}</span>
            <span aria-hidden data-testid="compare-track" className="block h-7 rounded-full border-2 border-border bg-card p-[3px]">
              <span
                data-testid="compare-fill"
                className={cn(
                  "block h-full min-w-[1.125rem] rounded-full",
                  i === 0 ? "bg-muted-foreground/60 forced-colors:bg-[GrayText]" : "bg-primary forced-colors:bg-[Highlight]",
                )}
                style={{ width: `${Math.max((row.value / max) * 100, 4)}%` }}
              />
            </span>
            <span className="col-start-2 text-sm text-foreground sm:col-start-auto">
              <span className="font-bold">{row.text}</span> {compare.unit}
            </span>
          </li>
        ))}
      </ul>
    </Figure>
  );
};

/* ---------- Sites on a shared base ---------- */

const SitesDiagram = ({ data }: { data: CaseDiagram }) => {
  const cols = data.nodes.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-3";
  return (
    <Figure title={data.title}>
      <ul className={cn("grid gap-3", cols)}>
        {data.nodes.map((site) => (
          <li key={site.label} className="rounded-xl border-2 border-border bg-card p-3">
            <p className="mb-2 text-base font-bold text-foreground">{site.label}</p>
            <ul className="space-y-1.5">
              {site.items?.map((item) => (
                <li
                  key={item}
                  className={cn(
                    "rounded-lg border-2 bg-background px-2.5 py-1.5 text-sm text-foreground",
                    data.lazyItems ? "border-dashed border-primary-ink" : "border-border"
                  )}
                >
                  {item}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>

      <div aria-hidden className={cn("grid h-6 items-center", cols)}>
        {data.nodes.map((site, i) => (
          <svg
            key={site.label}
            viewBox="0 0 24 24"
            focusable="false"
            className={cn("mx-auto h-6 w-5 text-primary-ink", i > 0 && "hidden sm:block")}
            {...strokeProps}
          >
            <path className="ill-dash" d="M12 3v16M6 14l6 6 6-6" />
          </svg>
        ))}
      </div>

      <ul className="space-y-2">
        {data.bases?.map((base) => (
          <li key={base.label} className="rounded-xl border-2 border-primary-ink bg-primary/10 px-4 py-2.5 text-center">
            <p className="text-base font-bold text-foreground">{base.label}</p>
            {base.sub && <p className="text-sm text-foreground">{base.sub}</p>}
          </li>
        ))}
      </ul>
      <Note>{data.note}</Note>
    </Figure>
  );
};

/* ---------- Layers: each one stands on the one below ---------- */

const LAYER_WIDTH = ["w-[82%]", "w-[91%]", "w-full"] as const;

const LayersDiagram = ({ data }: { data: CaseDiagram }) => (
  <Figure title={data.title}>
    <ol className="mx-auto flex max-w-xl flex-col items-center gap-2">
      {data.nodes.map((node, i) => (
        <li
          key={node.label}
          className={cn(
            "rounded-xl border-2 border-border border-b-4 border-b-primary-ink bg-card px-4 py-2.5 text-center",
            LAYER_WIDTH[Math.min(i + 3 - data.nodes.length, 2)] ?? "w-full"
          )}
        >
          <p className="text-base font-bold text-foreground">{node.label}</p>
          {node.sub && <p className="text-sm text-muted-foreground">{node.sub}</p>}
        </li>
      ))}
    </ol>
    <Note>{data.note}</Note>
  </Figure>
);

/* ---------- Entry point ---------- */

export const CaseStudyDiagram = ({ data }: { data: CaseDiagram }) => (
  <div className="w-full space-y-4" data-testid="case-study-diagram">
    {data.type === "sites" && <SitesDiagram data={data} />}
    {data.type === "pipeline" && <PipelineDiagram data={data} />}
    {data.type === "layers" && <LayersDiagram data={data} />}
    {data.timeline && <TimelineDiagram timeline={data.timeline} />}
    {data.compare && <CompareBars compare={data.compare} />}
  </div>
);
