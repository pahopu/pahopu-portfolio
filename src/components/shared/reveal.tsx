"use client";

import { prefersReducedMotion } from "@/lib/utils";
import { motion, useInView, type Transition, type UseInViewOptions } from "framer-motion";
import { useLayoutEffect, useRef, useState, type ElementType, type HTMLAttributes } from "react";

type RevealProps = HTMLAttributes<HTMLElement> & {
  /** The motion component to render, e.g. `motion.li`. */
  as?: ElementType;
  y?: number;
  scale?: number;
  delay?: number;
  transition?: Transition;
  margin?: UseInViewOptions["margin"];
  /** Reveal now, without waiting to be scrolled to. */
  show?: boolean;
};

/**
 * The scroll reveal (0.5s, ease-out, rising from `y`), safe for server-rendered text:
 * the HTML is visible, and a block is only hidden if, once mounted, it is not yet on screen.
 * Without JavaScript, with reduced motion, or when already on or above the screen, nothing moves.
 */
export function Reveal({
  as: Component = motion.div,
  y = 30,
  scale = 1,
  delay = 0,
  transition = { duration: 0.5, ease: "easeOut" },
  margin,
  show = false,
  ...props
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin });
  const [armed, setArmed] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current!;
    // No boxes means display: none (a card behind "Show more"): it has yet to be seen too
    if (!prefersReducedMotion() && (!el.getClientRects().length || el.getBoundingClientRect().top >= window.innerHeight)) setArmed(true);
  }, []);

  const hidden = armed && !inView && !show;

  return (
    <Component
      {...props}
      ref={ref}
      data-reveal
      initial={false}
      animate={hidden ? { opacity: 0, y, scale } : { opacity: 1, y: 0, scale: 1 }}
      transition={hidden ? { duration: 0 } : { ...transition, delay }}
    />
  );
}
