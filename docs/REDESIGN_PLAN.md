# XDEV CLUB — TOTAL REDESIGN PLAN (SHIPYARD)

> **Status:** approved (Phases 0–4 of research and planning; Phase A in execution).
> **Concept direction:** B — SHIPYARD. Consolidated 2026-11-03 on branch `redesign/studio-index-v2`.
> **Evidence note:** all reference findings carry VERIFIED / INFERRED / ASSUMED tags in the research conversation; nothing below claims techniques that were not directly observed or explicitly inferred.

## Research status
- Verified jury data + tech tags for six SOTD references (Oct 22 – Nov 2, 2026): Emotion, Forge, Brandon Yasin, Spyker (pool data), Don't Look Up, Grids.
- Live text read for all six; visual evidence via headless Chrome on Emotion/Forge/Brandon/Spyker/Don'tLookup; Grids host returned 403 — analyzed from jury-recorded elements; recordings captured by user for Grids/Forge/Brandon.
- No claims made where evidence was missing; all findings tagged VERIFIED/INFERRED/ASSUMED in the source conversation log.

## Decisions ledger (user-approved)
- Concept: **B — SHIPYARD** (persistent shared stage, stations as docks). Ledger/commit-log voice REMOVED everywhere. `/story` redesigned from scratch (CommitTrail + LogoInterlude deleted).
- No sound system (site is silent by design; no audio entry choice).
- Main goal of public site: identity — who we are, what we do, why. Event registration + joining = secondary features inside the site.
- Real media comes later → designed placeholder system (`MediaSlot`, honest `[ awaiting capture: … ]` labels) + a shot list for the club to capture (in §Media).
- Events API data is demo/test → keep truth-gated UI (honest loading/error/empty states; "Happening now" dock lights only when API says ongoing).
- ⌘K command bar: KEEP (Phase B). Orbit: trim 780vh→520vh, cards 12→8 on laptop — APPROVED.
- Story page 4 chapters + values + join; `[sample]` flags remain until user supplies real facts.

## Sections summary (full detail in the Phase 0–4 conversation log)
- Globals: SLIPWAY preloader (typographic tide gauge, 1.2–1.8s, skippable), PageCurtain route transition (two-beat wipe 480/320ms), morphing contextual nav labels, MediaSlot placeholders, YardStage persistent SVG layer (horizon/crane/tide/beam; DOM only; static on mobile/reduced motion), mono labels; tokens in globals.css + hooks/scene.js.
- `/` index: hero (viewport-safe, kept) → 00 Manifesto (180vh scrub pin; ghost type "YARD"; last word "ship.") → 01 Practice (scrub rows) → LivePulse (tide divider, CountUp, honest dashes) → 02 The manifest (events; scrub rows, cursor preview, truth-gated live chip) → 03 The crew (clip-wipe plates, velocity-coupled marquee) → Closing (`Ready to build?` scrub words + CTA) → footer lockup (XDEV wordmark).
- `/story`: 4 chapters (00 Beginning, 01 First workshop, 02 Going public, 03 The yard today) alternating night/morning, numeral grammar, values manifest, quiet join beat. Deletes CommitTrail.
- `/team`: crew plates + rows + velocity marquee; profile dialog untouched.
- `/events` + `/events/:id`: manifest rows; detail cover → media plate + scrim statement; existing a11y (lightbox arrows, form errors) preserved.
- Standalone pages: token/typography touch-ups only.

## Motion token table
- Durations: micro 120ms / fast 220ms / steady 500ms / scene 900ms.
- Eases: entrance `cubic-bezier(0.19,1,0.22,1)`; scrub = linear on progress + damped spring wrapper (stiffness 90 / damping 22); exit out-expo; springs only for cursor/magnetic.
- Staggers: words 45–70ms, rows 80–140ms.
- Scene windows: enterAt 0.02 / settleBy 0.55 / outBy 0.85 (every section obeys; titles lead, rows follow).
- Systems: scroll-owned (useSceneProgress) vs time-owned (Reveal/hover) vs ambient (YardStage) — never two owners on one element.
- Reduced motion: all systems collapse to static/intant states (armed in scene.js).

## Implementation roadmap
- Phase A (~1–2d): delete CommitTrail/LogoInterlude; content rewrites; PageCurtain + nav labels; MediaSlot + swaps; Story rebuild; per-stage verify (lint/build/browser).
- Phase B (~3–5d): SLIPWAY preloader; YardStage layer; orbit trim (520vh, masks, sleeping rAF); manifest scrub rows + chip truth; team velocity marquee; footer lockup; event detail plate; ⌘K bar.
- Phase C (~2d): 4-viewport + reduced-motion sweeps; contrast audit; perf trace (≤600KB landing JS, LCP<2.5s CPU×4); write `/docs/REDESIGN_PLAN.md`; final report.
- Files touched list (real paths) in conversation Phase 4 table.

## Risks & gates
- Over-animation gate: "if this animation vanished, would the story be weaker?" — else delete. One heroic motion per station.
- Mobile pins shrink, stage static; no blur filters (precomposed masks); videos preload=metadata; images AVIF/WebP.
- Copy anti-AI-tells: hand-authored voice; `[sample]` flagged until facts; demo API data labeled.

## Media shot list (club capture contract)
| Context | Spec | Qty |
|---|---|---|
| Orbit cards ("vessels") | 10 stills workshop/build-night moments 4:3/16:9 ≥1600px + 2 loops 10–15s | 10+2 |
| Hero/yard cover | 1 wide ambient still + 1 15s live-session loop | 1+1 |
| Story chapters | 5–7 stills: founding room, first workshop crowd, open event stage, build night, texture closeups | ~6 |
| Portraits | leadership 4:5 consistent light + 1 group wide | 4–8+1 |
| Event plates | 1–2 per past event (hover previews) | 4–8 |
| Texture | 2–3 desk/cable/notebook closeups | 3 |

## Copy needed from club (before Phase B polish)
- Founding facts (term/room/people), first-workshop story point, first open-event facts, club creed (1–2 lines), role-label confirmations, any real external project names (optional).
