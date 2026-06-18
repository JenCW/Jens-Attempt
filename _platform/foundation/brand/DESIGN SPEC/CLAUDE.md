# branded+Flow — Project Rules (persistent)

## RULE #1 — MOTION IS NON-NEGOTIABLE (highest priority)

**Every client-facing artifact MUST ship with gold-standard, award-winning, best-in-class motion and animation.** This applies to — landing pages, websites, forms, social posts, blogs, decks, emails, hero sections, **anything marketing/sales/client-facing.**

The bar is: **exquisite, breathtaking, classy, professional, raw and edgy.** Reads like a top studio shipped it.

**Under no circumstances may a generated artifact ever look AI-generated.** No generic templated motion, no canned fade-ins as the *only* gesture, no static client-facing pages.

What this means in practice — required, not optional:
- **A signature hero motion** on every page (the brand's "merge"/gradient/draw language, GSAP-grade orchestration, not a single CSS fade).
- **Scroll-choreographed reveals** with real stagger, easing, and direction — using the brand ease `cubic-bezier(0.22,1,0.36,1)` and the documented `--ease-*`/`--dur-*` tokens.
- **Living detail:** dashed-ring rotations, leader-line draws, pulse dots, gradient flow, hover flourishes, magnetic/parallax touches where tasteful.
- **Craft polish:** considered timing, overlap, anticipation/settle — never linear, never abrupt.
- **`prefers-reduced-motion` strictly honored** (the end-state must be the visible base; animate *from* hidden, never leave content stranded if JS/IO fails — use a visible-by-default + failsafe pattern).
- **Performance:** transform/opacity only, 60fps, no layout thrash.

If a deliverable can't yet have real motion (e.g. a static token specimen card), that's the only exception — and it should still feel crafted.

When in doubt: **more motion, more polish, more soul. Never less.**

## RULE #2 — Use the approved system, never invent
- The **dark branded+Flow design system in this project** (`colors_and_type.css`, `motion_and_space.css`, `light_theme.css`) is the approved **visual** spec. Build on its tokens/components.
- Never invent colors, fonts, wordmark treatments, or buttons. Pull from the real tokens.
- The **light theme** (`.bf-light`) is the inverse half — same palette/type, surfaces + text flipped, **teal accent unchanged.** Use it to balance the dark so the brand isn't dark-heavy.
- **PRODUCT / MESSAGING truth lives in `BRAND_MESSAGING.md`, not here.** The product is an **AI-powered front office + operating layer for small & mid-sized businesses, built first for residential remodelers** (residential remodelers are the stated **first market** — the company isn't remodeler-only forever, but remodelers come first). Five pillars → AI receptionist (Answer) · Comms triage · Follow-up · Visibility/Presence · **the Hub**. **DEPRECATED** (never use): old module names (Brand Build / Contact Core / Field Flow / Legacy Loop), the "$5M+ custom home builders / Southern-California-only" gate, and "marketing agency" framing. When writing ANY copy, conform to `BRAND_MESSAGING.md`.

## RULE #3 — Brand truth: canonical source
- **Canonical repo = `JenCW/brandedflow-v2`** (ratified by Jen). The repo is the source of truth; THIS project is the workshop. Nothing is "true" until committed back to v2 — a deliberate hand-off Jen approves; nothing syncs automatically.
- **Messaging truth = `BRAND_MESSAGING.md`** in this project (seeded from `uploads/branded-flow-website-messaging-recommendations.md`, the closest accurate current-state doc per Jen). It is the gate every artifact's copy must pass. Update it only when Jen changes positioning.
- **Visual truth = the dark DS** above (`_ds/` + the root CSS). NOTE: v2's *shipped site code* is light + an older $5M/SoCal framing — do NOT let it override the approved dark visual system or the current `BRAND_MESSAGING.md` unless Jen says so.

## RULE #4 — Continuity
- Read `WRAP.md` first every session; update it last. It carries status + where things live + the hard rules above.

## RULE #5 — Work until the objective is attained
- **Do not stop until the goal of the request is reached.** When the path is clear, keep going through every part of a multi-part ask — don't pause to ask permission between steps or hand back a half-finished objective. Ask only when genuinely blocked or when a real fork in direction needs Jen's call. Finish, verify, then report.
