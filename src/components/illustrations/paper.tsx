import type { ReactNode } from "react";

/* Paper-craft drawing kit shared by every project illustration so stroke widths, radii
   and shadows stay consistent: edges 1, ink details 1.5, panel radius 8, dog-ear 14. */

export const SPARKLE = "M12 1C12.6 8 16 11.4 23 12C16 12.6 12.6 16 12 23C11.4 16 8 12.6 1 12C8 11.4 11.4 8 12 1Z";

type PanelProps = { x: number; y: number; w: number; h: number; r?: number; fold?: number; children?: ReactNode };

/** A sheet of paper with a folded (dog-eared) top-right corner and a second sheet peeking out behind it. */
export const Panel = ({ x, y, w, h, r = 8, fold = 14, children }: PanelProps) => {
  const d = `M${x + r} ${y}H${x + w - fold}L${x + w} ${y + fold}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`;
  return (
    <g>
      <path d={d} transform="translate(3 4) rotate(1.2)" style={{ fill: "var(--ill-paper-shade)" }} opacity="0.6" />
      <path d={d} fill="url(#ill-paper)" strokeWidth="1" strokeLinejoin="round" filter="url(#ill-shadow)"
        style={{ stroke: "var(--ill-edge)" }} />
      <path d={`M${x + w - fold} ${y}V${y + fold}H${x + w}Z`} strokeWidth="1" strokeLinejoin="round"
        style={{ fill: "var(--ill-paper-shade)", stroke: "var(--ill-edge)" }} />
      {children}
    </g>
  );
};

/** Skeleton text line */
export const Line = ({ x, y, w, h = 3.5 }: { x: number; y: number; w: number; h?: number }) => (
  <rect x={x} y={y} width={w} height={h} rx={h / 2} style={{ fill: "var(--ill-edge)" }} opacity="0.55" />
);

/** Backdrop shared by all scenes: soft gradient, glow, stardust, grain and a few sparkles. */
export const Backdrop = () => (
  <>
    <rect width="400" height="260" fill="url(#ill-bg)" />
    <rect width="400" height="260" fill="url(#ill-glow)" />
    <rect width="400" height="260" fill="url(#ill-dust)" opacity="0.85" />
    <rect width="400" height="260" filter="url(#ill-grain)" opacity="0.14" />
    <g style={{ fill: "var(--ill-dust)" }} opacity="0.85">
      <path d={SPARKLE} transform="translate(26 30) scale(0.6)" />
      <path d={SPARKLE} transform="translate(352 22) scale(0.45)" />
      <path d={SPARKLE} transform="translate(340 196) scale(0.55)" />
    </g>
  </>
);

type SceneProps = {
  children: ReactNode;
  kind: string;
  tech: string;
  dot?: string;
};

/** Full-bleed illustration frame + readable label chip (ink on paper: AA in both themes). */
export const Scene = ({ children, kind, tech, dot = "var(--ill-accent)" }: SceneProps) => (
  <div className="select-none absolute inset-0 overflow-hidden group" style={{ background: "var(--ill-bg-bottom)" }}>
    <svg
      viewBox="0 0 400 260"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 w-full h-full"
      aria-hidden
      focusable="false"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Backdrop />
      <g className="ill-hover">{children}</g>
    </svg>
    <div
      className="absolute bottom-3 right-3 z-10 rounded-lg px-2.5 py-1 text-right shadow-md"
      style={{ background: "var(--ill-paper)", color: "var(--ill-ink)" }}
    >
      <div className="text-xs font-mono uppercase tracking-widest" style={{ color: "var(--ill-ink-2)" }}>{kind}</div>
      <div className="text-xs font-bold flex items-center gap-1.5 justify-end mt-0.5">
        <span className="w-1.5 h-1.5 rounded-full" style={{ background: dot, boxShadow: "0 0 0 1px var(--ill-ink)" }} />
        {tech}
      </div>
    </div>
  </div>
);
