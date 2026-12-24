"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { DURATION_BASE, EASE_STANDARD } from "@/lib/motion";

/**
 * The third signature motion pattern (design/tokens.md §Motion): a simple fade+rise
 * between route changes, keyed on the pathname. Scoped to each shell's own content area
 * (not the whole app) so persistent chrome — the sidebar, the shell header — never
 * remounts or re-animates on navigation, only the page content swaps.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: DURATION_BASE, ease: EASE_STANDARD }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
