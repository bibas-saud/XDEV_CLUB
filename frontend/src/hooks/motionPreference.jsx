import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { MotionConfig } from "motion/react";

/* Motion preference — explicit user intent beats OS defaults.
 *
 * When the OS reports prefers-reduced-motion, the site collapses to
 * statics (by design, honouring accessibility). But OS flags are set
 * for many incidental reasons (Windows is configured during setup,
 * some browsers ship "reduce effects" toggles, remote-desktop tools
 * force it) — so a user who explicitly asks for motion gets it.
 *
 *   auto  → respect the OS (default, accessible)
 *   full  → force every animation on, regardless of the OS flag
 *
 * The choice persists in localStorage and is mirrored twice:
 *   • as `data-motion="full"` on <html> (CSS @media blocks consult it)
 *   • through MotionConfig.reducedMotion="never" (motion/react reads
 *     this — every useReducedMotion() caller flips live)
 */

const STORAGE_KEY = "xdev-motion";
const OVERRIDE_EVENT = "xdev-motion-override";

export function getMotionOverride() {
  if (typeof window === "undefined") return "auto";
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "full" ? "full" : "auto";
  } catch {
    return "auto";
  }
}

export function setMotionOverride(v) {
  try {
    window.localStorage.setItem(STORAGE_KEY, v === "full" ? "full" : "auto");
  } catch {
    /* storage may be unavailable (private mode) — session-only then */
  }
  window.dispatchEvent(new Event(OVERRIDE_EVENT));
}

export function osPrefersReduced() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/* Shared predicate for effects that don't sit under MotionConfig
   (e.g. the raw matchMedia gates inside the WebGL gallery engine). */
export function prefersReducedMotion() {
  return osPrefersReduced() && getMotionOverride() !== "full";
}

const MotionModeContext = createContext({
  override: "auto",
  osReduced: false,
  setOverride: () => {},
});

export function useMotionMode() {
  return useContext(MotionModeContext);
}

export function MotionModeProvider({ children }) {
  const [override, setOverrideState] = useState(getMotionOverride);
  const [osReduced, setOsReduced] = useState(osPrefersReduced);

  useEffect(() => {
    const sync = () => {
      setOsReduced(osPrefersReduced());
      setOverrideState(getMotionOverride());
    };
    window.addEventListener(OVERRIDE_EVENT, sync);
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    mql.addEventListener?.("change", sync);
    return () => {
      window.removeEventListener(OVERRIDE_EVENT, sync);
      mql.removeEventListener?.("change", sync);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (override === "full") root.setAttribute("data-motion", "full");
    else root.removeAttribute("data-motion");
  }, [override]);

  const value = useMemo(
    () => ({
      override,
      osReduced,
      setOverride: (next) => {
        setMotionOverride(next);
      },
    }),
    [override, osReduced],
  );

  return (
    <MotionConfig reducedMotion={override === "full" ? "never" : "user"}>
      <MotionModeContext.Provider value={value}>
        {children}
      </MotionModeContext.Provider>
    </MotionConfig>
  );
}
