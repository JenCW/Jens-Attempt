# branded+Flow — Design Implementation Plan

**Created:** 2026-06-08 · **Status:** ready to execute in a fresh session
**Why this exists:** the full, latest Claude Design work was recovered from a handoff bundle after a chaotic session. This plan tells the next session exactly how to file it, build the site, and fix the type/spacing — without re-deriving anything.

---

## Source of truth (recovered — do not lose)

- **Full bundle (197 files):** `/Users/jennifercortez-walters/branded-flow-LATEST-design-2026-06-08/`
  - `project/` — the LATEST design (root level = current; `archive/` + nested `design_handoff_complete/` = older/duplicate, ignore for canonical)
  - `chats/chat1-4.md` — the 4 Claude Design transcripts. **READ THESE FIRST** — intent lives here.
  - `project/WRAP.md` + `project/README.md` + `project/BRAND_MESSAGING.md` + `project/CLAUDE.md` — the canonical spec.
- **Read-only safety backup:** `/Users/jennifercortez-walters/DESIGN-WORK-BACKUP-2026-06-08/`
- **Raw archive:** `/Users/jennifercortez-walters/branded-flow-LATEST-design-2026-06-08.tar.gz`
- **Visual index (serve the folder, open VIEW-ALL.html):** `branded-flow-LATEST-design-2026-06-08/VIEW-ALL.html`

## Canonical truth — do NOT drift (from the bundle's WRAP.md + README.md)

- **Positioning:** AI-powered front office + operating layer for small & mid-sized businesses, **built first for residential remodelers** (NOT "trades"). Remodelers = first market, not the whole mission. SoCal-only / $5M-only are RETIRED.
- **Five pillars (exact names):** Answer · Triage · Follow-up · Visibility · the Hub.
- **Tagline:** Brand. Automate. Nurture. (periods, never reordered). Promise: *"The work you're already doing becomes the system that moves you forward."*
- **Visual:** dark-first — `#141414` canvas, white text, single teal accent (`#21B9B2` flat / `#2BE9D9` bright), Poppins (headings cap weight **400**, body 300), JetBrains Mono eyebrows, small radii (2/6px), hairline borders, the 315° teal gradient (single-glyph `+` only — never clip across multi-char text). **Dark base + a few light `.bf-light` contrasting bands** (NOT all-light, NOT flat all-dark). Visual model = `branded+Flow - Website.html`.
- **Type fixes (the "font too big" problem):** display is **strong, not oversized** (match `preview/type-scale.html`, not the old oversized clamps); body larger/readable. Microcopy minimums: eyebrow 14px / lh 1.4 / 0.08em / wt 600; subhead 18px / lh 1.55 / wt 400 / max 62ch. No meaningful sentences in 10–11px mono.
- **Pricing:** NO public dollar amounts. "Priced on a call." **Kill the $1,500 / $1,200 / $2,000 figures** that appear in the website artifact — not approved.
- **Motion:** non-negotiable. Lenis smooth scroll, flow-ring, scroll-reveal, marquee. `prefers-reduced-motion` strictly honored.
- **Scrub (retired):** Brand Build / Contact Core / Field Flow / Legacy Loop · "$5M+ custom home builders" · "SoCal/Southern California" as audience gate · "marketing agency" (as identity) · "front-of-house AI employee" · Foundation/Elevate tiers · "the homes you build become the work that finds you next".
- **Voice:** direct, plain, calm, anti-hype. No emoji. No exclamation points. Em dash for pauses. One teal emphasis phrase per section.

## Animated website — where it is

- `project/branded+Flow - Website (offline).html` — self-contained (648K, motion inlined). Serve it (not file://) to view.
- `project/archive/branded+Flow - Website.html` — dark + light bands + flow-ring (the model to match).
- Motion engines: `animations.jsx`, `reel-scenes.jsx`, `hiw-*.jsx` (5 How-It-Works), `Brand Motion Reel.html`, `motion_and_space.css`.

---

## THE PLAN

### Phase 0 — Orient (fresh session)
1. Read `chats/chat1-4.md` in the bundle (intent + where Jen landed).
2. Re-read this file + the bundle's `WRAP.md` / `README.md` / `BRAND_MESSAGING.md`.
3. Serve the bundle folder and open the animated website + VIEW-ALL.html to see the target.

### Phase 1 — File the design system into the repo, usable & grouped
- Make `_platform/foundation/brand/DESIGN SPEC/` the **single canonical** design system from the LATEST bundle (already partly synced this session). De-duplicate: keep ONE copy; the bundle's `archive/` and nested `design_handoff_complete/` copies are history — do not let them double-count.
- Group the docs together at the brand root: `README.md` (v3 spec), `BRAND_MESSAGING.md` (copy gate), `CLAUDE.md` (rules), `SKILL.md`, `WRAP.md`, next to `BRAND_GUIDELINES.md`.
- Reconcile `BRAND_GUIDELINES.md` product section → five pillars.
- Land motion files + the `Website.html` model into the canonical DESIGN SPEC.

### Phase 2 — Rebuild the live marketing site
**Zone:** `business-os/marketing/marketing-site/` (Next.js). OGEVU: marketing zone has `directive.md`, not NOT_READY.
- Port the dark animated design from `branded+Flow - Website.html` into the Next.js site (recreate, don't copy prototype internals):
  - Flip `app/globals.css` + `tailwind.config.ts` to the dark DS tokens (from `colors_and_type.css`).
  - Sections: Hero (Brand. Automate. Nurture.), marquee, name moment, belief, 5-pillar rail, AI receptionist, flywheel (Hub at center), founder, pricing (no $), final CTA, footer.
  - Motion: flow-ring + Lenis + scroll-reveal + marquee; reduced-motion honored.
  - Copy: residential remodelers, five pillars, no dollar figures, scrub all retired terms (grep list above — but KEEP "remodelers").
  - Dark base + ~3 light `.bf-light` bands.
- Reconcile `business-os/marketing/directive.md` (stale: $5M/SoCal/Foundation/Elevate/4-modules) → remodelers / five pillars / priced-on-a-call. KEEP its voice rules, banned-words list, and leads-vs-referrals rule.

### Phase 3 — Fix type / spacing / clamping (so it can't drift again)
- Wire the site to ONE type scale matching the canonical (display strong-not-oversized, body readable). Remove the per-section hardcoded oversized `clamp()` values that caused "font too big everywhere."
- Apply microcopy minimums. Verify against `preview/type-scale.html` + `type-display.html`.

### Phase 4 — Verify + ship
- `npm run dev` (port 3100). Compare against `branded+Flow - Website.html`. Screenshot.
- Show Jen on localhost. Iterate surgically (NOT full rewrites).
- Commit + deploy ONLY on Jen's explicit yes. Netlify auto-deploys on push to `main`.

## Guardrails
- `_platform/` edits trip the Rule 11 orchestrator gate — announce decision + `touch .claude/hook-state/executor-scan/_platform` to unblock.
- Surgical edits over full-file rewrites (restart-cost lesson).
- Nothing publishes/commits/deploys without Jen's explicit yes.
- The recovered bundle is the source; the repo is canonical once committed.
