"use client";

import { prefersReducedMotion } from "@/lib/utils";
import { motion, useInView } from "framer-motion";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

/**
 * The home sections' scroll reveal (0.5s, ease-out, rising from `y`), safe for server-rendered text:
 * the HTML is visible, and a block is only hidden if, once mounted, it is still below the screen.
 * Without JavaScript, with reduced motion, or when already on or above the screen, nothing moves.
 */
export function Reveal({ children, y = 30, delay = 0, className }: { children: ReactNode; y?: number; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });
  const [armed, setArmed] = useState(false);

  useLayoutEffect(() => {
    if (!prefersReducedMotion() && ref.current!.getBoundingClientRect().top >= window.innerHeight) setArmed(true);
  }, []);

  const hidden = armed && !inView;

  return (
    <motion.div
      ref={ref}
      data-reveal
      className={className}
      initial={false}
      animate={hidden ? { opacity: 0, y } : { opacity: 1, y: 0 }}
      transition={hidden ? { duration: 0 } : { duration: 0.5, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
