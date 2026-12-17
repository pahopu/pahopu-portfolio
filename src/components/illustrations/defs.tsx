/* Shared SVG defs for every paper-craft illustration (project art, clouds, mist).
   Rendered once per page; illustrations reference these by id. Colours come from the
   --ill-* CSS tokens, so one set of defs serves both themes. */
const stop = (offset: string, color: string, opacity = 1) => (
  <stop offset={offset} style={{ stopColor: color, stopOpacity: opacity }} />
);

export const IllustrationDefs = () => (
  <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden focusable="false">
    <defs>
      <linearGradient id="ill-bg" x1="0" y1="0" x2="0.3" y2="1">
        {stop("0", "var(--ill-bg-top)")}
        {stop("1", "var(--ill-bg-bottom)")}
      </linearGradient>
      <radialGradient id="ill-glow" cx="50%" cy="42%" r="58%">
        {stop("0", "var(--ill-glow)", 0.5)}
        {stop("1", "var(--ill-glow)", 0)}
      </radialGradient>
      <linearGradient id="ill-paper" x1="0" y1="0" x2="1" y2="1">
        {stop("0", "var(--ill-paper)")}
        {stop("0.65", "var(--ill-paper)")}
        {stop("1", "var(--ill-paper-shade)")}
      </linearGradient>
      <linearGradient id="ill-cloud" x1="0" y1="0" x2="0" y2="1">
        {stop("0", "var(--ill-cloud-top)")}
        {stop("1", "var(--ill-cloud-bottom)")}
      </linearGradient>
      <radialGradient id="ill-mist" cx="50%" cy="50%" r="50%">
        {stop("0", "var(--ill-dust)", 0.28)}
        {stop("1", "var(--ill-dust)", 0)}
      </radialGradient>
      {/* tiny stardust, tiled */}
      <pattern id="ill-dust" width="97" height="83" patternUnits="userSpaceOnUse">
        <g style={{ fill: "var(--ill-dust)" }}>
          <circle cx="9" cy="14" r="1.1" opacity="0.8" />
          <circle cx="41" cy="6" r="0.7" opacity="0.6" />
          <circle cx="73" cy="22" r="1.2" opacity="0.75" />
          <circle cx="27" cy="46" r="0.8" opacity="0.55" />
          <circle cx="58" cy="58" r="1" opacity="0.7" />
          <circle cx="88" cy="70" r="0.7" opacity="0.6" />
          <circle cx="14" cy="74" r="1.1" opacity="0.65" />
        </g>
      </pattern>
      {/* pixel/paper bricks for the Mario scene */}
      <pattern id="ill-brick" width="40" height="40" patternUnits="userSpaceOnUse">
        <rect width="40" height="40" style={{ fill: "var(--ill-paper-shade)" }} />
        <path d="M0 0H40M0 20H40M0 40H40M20 0V20M0 20V40M40 20V40" fill="none" strokeWidth="1.5"
          style={{ stroke: "var(--ill-edge)" }} />
      </pattern>
      <filter id="ill-shadow" x="-20%" y="-20%" width="140%" height="150%">
        <feDropShadow dx="0" dy="3" stdDeviation="3" style={{ floodColor: "var(--ill-shadow)" }} floodOpacity="0.32" />
      </filter>
      <filter id="ill-soft" x="-10%" y="-10%" width="120%" height="120%">
        <feGaussianBlur stdDeviation="1.4" />
      </filter>
      <filter id="ill-grain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
        <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.4 0 0 0 -0.55" />
      </filter>
    </defs>
  </svg>
);
