import { useScroll, useSpring } from "motion/react";
import { useSiteReducedMotion } from "@/hooks/useSiteReducedMotion";

/**
 * Scene progress — the project's one scrub primitive.
 *
 * Mirrors ScrollTrigger's `scrub: 1` semantics using the existing Motion
 * stack: scroll position advances a progress value 0→1, a damped spring
 * gives it the same "catch-up" feel, and every beat in a scene derives
 * from this value. Sections that animate together therefore share one
 * physical motion — never independent time-gates. Fine-pointer users
 * get zero damping (prefers-reduced-motion / touch = near-instant).
 */
export function useSceneProgress(
  ref,
  {
    offset = ["start end", "end start"],
    stiffness = 90,
    damping = 22,
    mass = 0.4,
  } = {},
) {
  const reduced = useSiteReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset });
  return useSpring(scrollYProgress, {
    stiffness: reduced ? 600 : stiffness,
    damping: reduced ? 120 : damping,
    mass: reduced ? 0.05 : mass,
  });
}

/* Scene-shared beat windows (progress fractions inside a section).
   Reveals must COMPLETE inside these — never while a section leaves. */
export const SCENE = {
  /* when a scene starts playing after entering the viewport */
  enterAt: 0.02,
  /* by when the lead element must have landed */
  settleBy: 0.55,
  /* reveals finish before this so nothing completes while exiting */
  outBy: 0.85,
};
