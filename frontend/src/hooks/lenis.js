import { createContext, useContext } from "react";

/** Shared, public-site Lenis instance (null when reduced motion is on). */
export const LenisContext = createContext(null);

export function useLenis() {
  return useContext(LenisContext);
}
