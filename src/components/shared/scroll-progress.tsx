"use client";

import { PaperBoat } from "@/components/shared/paper-boat";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";

/* The star-shaped head used in the light (CONGBDAY) theme */
const StarHead = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4" aria-hidden focusable="false">
    <path
      d="M12 2L14.39 8.26L21 9.27L16.5 13.97L17.78 21L12 17.77L6.22 21L7.5 13.97L3 9.27L9.61 8.26Z"
      fill="#FFE566" stroke="var(--blue-ink)" strokeWidth="1.6" strokeLinejoin="round"
    />
  </svg>
);

export const ScrollProgress = () => {
  const { scrollYProgress } = useScroll();

  /* --- SMOOTHING PHYSICS --- */
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });
  const headLeft = useTransform(scaleX, (v) => `${v * 100}%`);
  const headOpacity = useTransform(scaleX, [0, 0.015], [0, 1]);

  return (
    <div data-testid="scroll-progress" className="fixed top-0 inset-x-0 z-100 h-1 pointer-events-none" aria-hidden>
      <motion.div className="absolute inset-0 bg-primary origin-left" style={{ scaleX }} />
      {/* Head hangs from the tip of the bar: a star in light (CONGBDAY), a tiny paper boat in dark (CONGB812) */}
      <motion.div
        className="absolute top-1 -translate-x-full flex items-start"
        style={{ left: headLeft, opacity: headOpacity }}
      >
        <span className="dark:hidden"><StarHead /></span>
        <span className="hidden dark:block"><PaperBoat glow={false} className="w-5 h-auto" /></span>
      </motion.div>
    </div>
  );
};
