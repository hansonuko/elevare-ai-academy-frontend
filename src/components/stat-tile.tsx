"use client";

import { useEffect, useState, type ReactNode } from "react";
import { animate, useMotionValue, useMotionValueEvent, useReducedMotion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { EASE_LUXURY } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface StatTileProps {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  icon?: ReactNode;
  /** Use the gold glow instead of the maroon one — for earnings/premium figures. */
  accent?: "maroon" | "gold";
  className?: string;
}

/**
 * The one signature "animated count-up" pattern used across every stat tile in the
 * dashboard (see design/tokens.md §Motion). Respects prefers-reduced-motion by snapping
 * straight to the final value instead of tweening.
 */
export function StatTile({
  label,
  value,
  prefix = "",
  suffix = "",
  icon,
  accent = "maroon",
  className,
}: StatTileProps) {
  const shouldReduceMotion = useReducedMotion();
  const motionValue = useMotionValue(shouldReduceMotion ? value : 0);
  const [display, setDisplay] = useState(shouldReduceMotion ? value : 0);

  useMotionValueEvent(motionValue, "change", (latest) => setDisplay(Math.round(latest)));

  useEffect(() => {
    if (shouldReduceMotion) {
      motionValue.set(value);
      return;
    }
    const controls = animate(motionValue, value, {
      duration: 1.1,
      ease: EASE_LUXURY,
    });
    return controls.stop;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, shouldReduceMotion]);

  return (
    <Card
      className={cn(
        "border-border/60 transition-shadow",
        accent === "gold" ? "hover:shadow-glow-gold" : "hover:shadow-glow-brand",
        className,
      )}
    >
      <CardContent className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="font-display text-3xl tabular-nums tracking-tight">
            {prefix}
            {display.toLocaleString()}
            {suffix}
          </p>
        </div>
        {icon && (
          <div
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-full",
              accent === "gold"
                ? "bg-gold-500/15 text-gold-700 dark:text-gold-300"
                : "bg-primary/10 text-primary",
            )}
          >
            {icon}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
