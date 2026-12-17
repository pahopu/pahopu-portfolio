import { cn } from "@/lib/utils";

// One bumpy cloud outline (flat base, four rounded lobes)
const CLOUD = "M30 100a22 22 0 0 1 4-43a30 30 0 0 1 56-14a26 26 0 0 1 48 6a22 22 0 0 1 36 25a20 20 0 0 1-6 26z";

/* Layered paper cloud: a blurred back sheet, a mid sheet and a front sheet that fade from
   white to pale blue, with a faint shadow underneath. Gradients/filters live in <IllustrationDefs />. */
export const LayeredCloud = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 220 120" className={cn("pointer-events-none select-none overflow-visible", className)} aria-hidden focusable="false">
    <g filter="url(#ill-soft)">
      <path d={CLOUD} transform="translate(-14 14) scale(1.12)" fill="url(#ill-cloud)" opacity="0.32" />
    </g>
    <path d={CLOUD} transform="translate(10 6) scale(0.98)" fill="url(#ill-cloud)" opacity="0.55" />
    <path d={CLOUD} transform="translate(0 4)" fill="url(#ill-cloud)" opacity="0.92" />
    <ellipse cx="100" cy="104" rx="72" ry="5" fill="var(--ill-cloud-bottom)" opacity="0.28" />
  </svg>
);

/* Dark theme: a soft band of drifting mist instead of daytime clouds */
export const MistBand = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 400 120" preserveAspectRatio="none" className={cn("pointer-events-none select-none", className)} aria-hidden focusable="false">
    <ellipse cx="200" cy="60" rx="200" ry="60" fill="url(#ill-mist)" />
  </svg>
);
