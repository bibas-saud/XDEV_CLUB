import { useReducedMotion } from "motion/react";

import { useMotionMode } from "@/hooks/motionPreference";

/**
 * The site-wide motion gate.
 *
 * motion/react's own `useReducedMotion` reads the raw OS media query and
 * ignores MotionConfig in this version — so an OS flag set for incidental
 * reasons (Windows setup, browser toggles) would strip every animation
 * with no recourse. This overlay lets the site's explicit choice win:
 * full motion is the default, and the nav's Static option ("auto")
 * restores the OS reduced-motion behaviour when the user asks for it.
 */
export function useSiteReducedMotion() {
  const motionReduced = useReducedMotion();
  const { override } = useMotionMode();
  return override === "full" ? false : Boolean(motionReduced);
}
