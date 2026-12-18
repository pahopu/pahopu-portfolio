import { useId } from "react";
import { cn } from "@/lib/utils";

/* One shared cloud recipe (220x120 viewBox, bottom edge at y=100). Every cloud is an asymmetric stack
   of overlapping circles (the biggest puff sits about a third in from one side, smaller puffs step down
   to the sides, one tiny puff rides on top of a side puff) on a pill-shaped base: round end caps joined
   by a gently convex underside. Creases between puffs are shallow and there is no corner anywhere.
   Two flat tones: the body (--ill-cloud-top) and a bluer underside (--ill-cloud-bottom) clipped to the
   silhouette. The body is one group, so group opacity never double-darkens where puffs overlap. */

type Puff = readonly [cx: number, cy: number, r: number];
type Spec = { base: string; puffs: readonly Puff[]; shadeFrom: number; shadow: { cx: number; rx: number } };

/* Pill base: two round caps (radius r, centres at x1/x2, y yc) with a flat top that hides inside the puffs and
   one big arc for the underside, tangent to both caps so no corner forms where they meet. */
const pill = (x1: number, x2: number, yc: number, r: number, R: number) => {
  const mid = (x1 + x2) / 2;
  const half = (x2 - x1) / 2;
  const cy = yc - Math.sqrt((R - r) ** 2 - half ** 2);
  const k = R / (R - r);
  const tx = (x: number) => (mid + (x - mid) * k).toFixed(1);
  const ty = (cy + (yc - cy) * k).toFixed(1);
  return `M${x1} ${yc - r}H${x2}A${r} ${r} 0 0 1 ${tx(x2)} ${ty}A${R} ${R} 0 0 1 ${tx(x1)} ${ty}A${r} ${r} 0 0 1 ${x1} ${yc - r}Z`;
};

export const CLOUD_SPECS = {
  // tall cumulus: radii 36 (big, left third), 28, 22, 18, tiny 11 on the 28 puff; base 148 wide
  cumulus: {
    base: pill(32, 160, 74, 20, 360),
    puffs: [[72, 48, 36], [112, 58, 28], [146, 68, 22], [38, 68, 18], [123, 33, 11]],
    shadeFrom: 72,
    shadow: { cx: 96, rx: 60 },
  },
  // long low cloud: radii 30, 22, 26, 18, 18, tiny 10; base 172 wide
  long: {
    base: pill(26, 194, 82, 18, 600),
    puffs: [[64, 58, 30], [112, 68, 22], [150, 62, 26], [178, 76, 18], [34, 76, 18], [84, 32, 10]],
    shadeFrom: 80,
    shadow: { cx: 110, rx: 80 },
  },
  // small wisp: radii 18, 12, 10; base 90 wide
  wisp: {
    base: pill(60, 150, 88, 10, 500),
    puffs: [[96, 78, 18], [126, 84, 12], [72, 86, 10]],
    shadeFrom: 88,
    shadow: { cx: 105, rx: 40 },
  },
} satisfies Record<string, Spec>;

export type CloudVariant = keyof typeof CLOUD_SPECS;

const Body = ({ spec, clipId }: { spec: Spec; clipId: string }) => (
  <g>
    <clipPath id={clipId}>
      <path d={spec.base} />
      {spec.puffs.map(([cx, cy, r]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />)}
    </clipPath>
    <g style={{ fill: "var(--ill-cloud-top)" }}>
      <path d={spec.base} />
      {spec.puffs.map(([cx, cy, r]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} />)}
    </g>
    <g clipPath={`url(#${clipId})`}>
      <path
        d={`M0 ${spec.shadeFrom}C50 ${spec.shadeFrom - 7} 90 ${spec.shadeFrom + 6} 130 ${spec.shadeFrom}S190 ${spec.shadeFrom - 4} 230 ${spec.shadeFrom + 3}V130H0Z`}
        style={{ fill: "var(--ill-cloud-bottom)" }}
        opacity="0.6"
      />
    </g>
  </g>
);

type CloudProps = {
  className?: string;
  variant?: CloudVariant;
  /** mirror the drawing so neighbouring clouds do not repeat the same profile */
  flip?: boolean;
  /** add a small wisp floating beside the cloud */
  satellite?: boolean;
};

export const Cloud = ({ className, variant = "cumulus", flip = false, satellite = false }: CloudProps) => {
  const id = useId();
  const spec: Spec = CLOUD_SPECS[variant];
  return (
    <svg viewBox="0 0 220 120" className={cn("pointer-events-none select-none overflow-visible", className)} aria-hidden focusable="false">
      <g transform={flip ? "translate(220 0) scale(-1 1)" : undefined}>
        <ellipse cx={spec.shadow.cx} cy="102" rx={spec.shadow.rx} ry="4" filter="url(#ill-soft)" opacity="0.22" style={{ fill: "var(--ill-cloud-bottom)" }} />
        <Body spec={spec} clipId={`${id}-body`} />
        {satellite && (
          <g opacity="0.8" transform="translate(152 -22) scale(0.42)"><Body spec={CLOUD_SPECS.wisp} clipId={`${id}-wisp`} /></g>
        )}
      </g>
    </svg>
  );
};

/* Dark theme: a soft band of drifting mist instead of daytime clouds */
export const MistBand = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 400 120" preserveAspectRatio="none" className={cn("pointer-events-none select-none", className)} aria-hidden focusable="false">
    <ellipse cx="200" cy="60" rx="200" ry="60" fill="url(#ill-mist)" />
  </svg>
);
