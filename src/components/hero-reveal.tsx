"use client";

import type { ReactNode } from "react";
import { motion, type Variants } from "framer-motion";
import { DURATION_LUXURY, EASE_LUXURY } from "@/lib/motion";

const container: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 0.05 },
  },
};

const item: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION_LUXURY, ease: EASE_LUXURY },
  },
};

/**
 * The signature "stagger-in" entrance pattern (design/tokens.md §Motion), applied to the
 * hero's direct children. Reduced-motion handling isn't done here — it's applied once,
 * globally, via <MotionConfig reducedMotion="user"> in components/providers.tsx.
 */
export function HeroReveal({ children }: { children: ReactNode }) {
  return (
    <motion.div variants={container} initial="hidden" animate="show">
      {Array.isArray(children) ? (
        children.map((child, i) => (
          <motion.div variants={item} key={i}>
            {child}
          </motion.div>
        ))
      ) : (
        <motion.div variants={item}>{children}</motion.div>
      )}
    </motion.div>
  );
}
