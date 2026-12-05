import * as DialogPrimitive from "@radix-ui/react-dialog";
import { motion, AnimatePresence } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { ArrowUpRight, X } from "lucide-react";
import { Logo } from "@/components/Logo";
import { useTheme } from "@/hooks/useTheme";
import { useLenis } from "@/hooks/lenis";
import { useMotionMode } from "@/hooks/motionPreference";
import { useSiteReducedMotion } from "@/hooks/useSiteReducedMotion";
import { cn } from "@/utils/cn";

const LINKS = [
  { to: "/", label: "Index" },
  { to: "/story", label: "Story" },
  { to: "/team", label: "Team" },
  { to: "/events", label: "Events" },
];

function ThemeToggle({ className }) {
  const { theme, toggle } = useTheme();
  const isDark = theme === "dark";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={cn(
        "min-h-11 px-3 font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase transition-colors duration-200 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
    >
      {isDark ? "Light" : "Dark"}
    </button>
  );
}

/* Escape hatch for OS-level "prefers-reduced-motion": when the system
   strips animation, users can still ask the site for full motion
   (Windows sets this flag during setup; it isn't always deliberate).
   Hidden entirely when the OS doesn't reduce. */
function MotionToggle({ className }) {
  const { override, osReduced, setOverride } = useMotionMode();
  if (!osReduced) return null;
  const forced = override === "full";
  return (
    <button
      type="button"
      onClick={() => setOverride(forced ? "auto" : "full")}
      aria-pressed={forced}
      aria-label={
        forced
          ? "Follow the system's reduced-motion setting again"
          : "Force site animations on"
      }
      className={cn(
        "min-h-11 px-3 font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase transition-colors duration-200 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
    >
      {forced ? "Motion: On" : "Motion: Off"}
    </button>
  );
}

export function SiteNav() {
  const [open, setOpen] = useState(false);
  const [portalContainer, setPortalContainer] = useState(null);
  const reduced = useSiteReducedMotion();
  const lenisRef = useLenis();
  const firstLinkRef = useRef(null);
  const menuButtonRef = useRef(null);

  /* Radix's scroll-lock alone can't hold the page: Lenis owns the wheel.
     Hand the virtual scroll back while the sheet is open. */
  useEffect(() => {
    if (!open) return;
    const lenis = lenisRef?.current;
    lenis?.stop();
    return () => lenis?.start();
  }, [open, lenisRef]);

  /* Native scroll must stop too. Radix handles focus and Escape, but
     Lenis + the fixed sheet can still let the page behind move. */
  useEffect(() => {
    if (!open) return;
    const body = document.body;
    const html = document.documentElement;
    const prevBody = body.style.overflow;
    const prevHtml = html.style.overflow;
    body.style.overflow = "hidden";
    html.style.overflow = "hidden";
    return () => {
      body.style.overflow = prevBody;
      html.style.overflow = prevHtml;
    };
  }, [open]);

  return (
    <>
      {/* Permanent frosted glass — content (e.g. the orbiting showcase
          cards) always hides behind the bar instead of showing through. */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background/85 backdrop-blur-lg">
        <nav
          aria-label="Main"
          className="mx-auto flex h-16 max-w-[110rem] items-center justify-between px-5 sm:px-8"
        >
          <Link
            to="/"
            aria-label="XDEV Club home"
            className="-ml-2 grid min-h-11 min-w-11 place-items-center rounded-sm focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Logo markOnly className="h-7 w-auto" />
          </Link>

          {/* Desktop links */}
          <div className="hidden items-center md:flex">
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                className={({ isActive }) =>
                  cn(
                    "inline-flex min-h-11 items-center px-4 font-mono text-[11px] tracking-[0.2em] uppercase transition-colors duration-200",
                    isActive
                      ? "text-signal"
                      : "text-muted-foreground hover:text-foreground"
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
            <span aria-hidden="true" className="mx-2 h-4 w-px bg-border" />
            <a
              href="/admin/login"
              className="inline-flex min-h-11 items-center px-4 font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase transition-colors duration-200 hover:text-foreground"
            >
              Admin
            </a>
            <MotionToggle />
            <ThemeToggle />
          </div>

          {/* Mobile — Radix dialog: focus trap, Escape, scroll lock, ARIA */}
          <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
            <DialogPrimitive.Trigger asChild>
              <button
                ref={menuButtonRef}
                type="button"
                className="min-h-11 px-3 font-mono text-[11px] tracking-[0.2em] uppercase focus-visible:ring-2 focus-visible:ring-ring md:hidden"
              >
                Menu
              </button>
            </DialogPrimitive.Trigger>
            <AnimatePresence>
              {open && portalContainer && (
                <DialogPrimitive.Portal forceMount container={portalContainer}>
                  <DialogPrimitive.Content
                    asChild
                    forceMount
                    aria-modal="true"
                    className="fixed inset-0 z-[60] bg-background md:hidden"
                    onOpenAutoFocus={(e) => {
                      e.preventDefault();
                      firstLinkRef.current?.focus({ preventScroll: true });
                    }}
                    onCloseAutoFocus={(e) => {
                      e.preventDefault();
                      menuButtonRef.current?.focus({ preventScroll: true });
                    }}
                  >
                    <motion.div
                      initial={reduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
                      transition={
                        reduced
                          ? { opacity: { duration: 0.15 } }
                          : { duration: 0.25, ease: [0.19, 1, 0.22, 1] }
                      }
                      className="flex h-full max-h-svh w-full flex-col overflow-y-auto"
                    >
                      <DialogPrimitive.Title className="sr-only">
                        Club navigation
                      </DialogPrimitive.Title>
                      <DialogPrimitive.Description className="sr-only">
                        Jump between the studio index pages.
                      </DialogPrimitive.Description>

                      <DialogPrimitive.Close asChild>
                        <button
                          type="button"
                          aria-label="Close menu"
                          className="absolute right-4 top-3 z-20 grid size-11 place-items-center border border-border bg-background/80 text-foreground backdrop-blur transition-colors hover:bg-card focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <X size={18} aria-hidden="true" />
                        </button>
                      </DialogPrimitive.Close>

                      <div aria-hidden="true" className="h-16 shrink-0" />

                      <nav aria-label="Mobile" className="flex flex-1 flex-col justify-center px-6">
                        <ul className="space-y-2">
                          {[...LINKS, { to: "/admin/login", label: "Admin" }].map(
                            (link, i) => (
                              <motion.li
                                key={link.to}
                                initial={reduced ? { opacity: 0 } : { opacity: 0, x: -18 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={
                                  reduced
                                    ? { opacity: { duration: 0.15, delay: i * 0.02 } }
                                    : { delay: 0.08 + i * 0.06, duration: 0.4 }
                                }
                              >
                                <NavLink
                                  to={link.to}
                                  end={link.to === "/"}
                                  onClick={() => setOpen(false)}
                                  ref={i === 0 ? firstLinkRef : undefined}
                                  className={({ isActive }) =>
                                    cn(
                                      "group flex min-h-11 items-baseline gap-4 py-1",
                                      isActive ? "text-signal" : "text-foreground"
                                    )
                                  }
                                >
                                  <span className="font-mono text-xs text-muted-foreground">
                                    0{i + 1}
                                  </span>
                                  <span className="display text-5xl">{link.label}</span>
                                  <ArrowUpRight
                                    size={22}
                                    aria-hidden="true"
                                    className="self-center opacity-0 transition-opacity group-hover:opacity-100"
                                  />
                                </NavLink>
                              </motion.li>
                            )
                          )}
                        </ul>
                      </nav>

                      <div className="flex items-center justify-between border-t border-border px-6 py-4">
                        <span className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground uppercase">
                          XDEV — Build what's next
                        </span>
                        <div className="flex items-center gap-1">
                          <MotionToggle />
                          <ThemeToggle />
                        </div>
                      </div>
                    </motion.div>
                  </DialogPrimitive.Content>
                </DialogPrimitive.Portal>
              )}
            </AnimatePresence>
          </DialogPrimitive.Root>
        </nav>
      </header>

      {/* Portal target lives outside the backdrop-filter header. A fixed
          descendant of the header would be trapped in its 64px box. */}
      <div ref={setPortalContainer} />
    </>
  );
}
