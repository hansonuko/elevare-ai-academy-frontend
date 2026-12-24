/**
 * Shared Framer Motion constants, mirroring design/tokens.md's "Motion tokens" table.
 * Framer Motion needs real bezier arrays/numbers (it can't read CSS custom properties), so
 * these are the single JS-side source of truth — components should import from here rather
 * than re-hardcoding the curves.
 */

export const DURATION_FAST = 0.15;
export const DURATION_BASE = 0.25;
export const DURATION_SLOW = 0.4;
export const DURATION_LUXURY = 0.6;

export const EASE_STANDARD = [0.4, 0, 0.2, 1] as const;
export const EASE_LUXURY = [0.16, 1, 0.3, 1] as const;
