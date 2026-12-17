import { cn } from "@/lib/utils";

/* Hand-drawn origami paper plane — the CONGBDAY counterpart to the night paper boat. Same flat
   paper-craft style: white sheet, pale-blue shaded folds, hairline fold lines, one tiny star
   in the album yellow, and a dotted trail. Original artwork. */
export const PaperPlane = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 270 130"
    className={cn("pointer-events-none select-none overflow-visible", className)}
    aria-hidden
    focusable="false"
  >
    {/* Dotted flight trail curling away behind the tail */}
    <path
      d="M64 96C40 112 26 94 14 104C4 112 -2 108 -10 100"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeDasharray="1 7"
      opacity="0.9"
    />
    <g transform="translate(66 0)" style={{ filter: "drop-shadow(0 6px 8px rgb(18 48 127 / 0.28))" }}>
      {/* Upper wing (lit face) */}
      <path d="M190 46 L18 24 L72 64 Z" fill="#FFFFFF" />
      {/* Far wing */}
      <path d="M190 46 L72 64 L98 84 Z" fill="#DCE8FB" />
      {/* Keel fold in shade */}
      <path d="M72 64 L98 84 L60 102 Z" fill="#B7CBEF" />
      {/* Fold lines */}
      <g fill="none" stroke="#9FB6E0" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round">
        <path d="M190 46 L18 24 L72 64 L60 102 L98 84 Z" />
        <path d="M190 46 L72 64" />
        <path d="M72 64 L98 84" strokeOpacity="0.7" />
      </g>
      {/* Tiny album-yellow star on the wing */}
      <path
        d="M104 43 L106.2 48.6 L112 49.2 L107.7 53 L109 58.8 L104 55.8 L99 58.8 L100.3 53 L96 49.2 L101.8 48.6 Z"
        fill="#FFE566"
        stroke="#FFE566"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </g>
  </svg>
);
