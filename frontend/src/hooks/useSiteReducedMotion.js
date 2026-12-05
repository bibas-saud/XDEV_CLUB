import { useReducedMotion } from "motion/react";

import { useMotionMode } from "@/hooks/motionPreference";

/**
 * The site-wide motion gate.
 *
 * motion/react's own `useReducedMotion` reads the raw OS media query and
 * ignores MotionConfig in this version — so an OS flag set for incidental
 * reasons (Windows setup, browser toggles) would strip every animation
 * with no recourse. This overlay lets the user's explicit choice win:
 * the nav's Motion toggle ("full") always returns false; otherwise the
 * OS preference is respected as designed.
 */
export function useSiteReducedMotion() {
  const motionReduced = useReducedMotion();
  const { override } = useMotionMode();
  return override === "full" ? false : Boolean(motionReduced);
}
