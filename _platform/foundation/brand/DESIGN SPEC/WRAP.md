# branded+Flow — Session Wrap / Handoff (WRAP.md)

**Last updated:** June 8, 2026 · **Project type:** Design System (this project IS the system; a
compiler regenerates `_ds_bundle.js`, `_ds_manifest.json`, `_adherence.oxlintrc.json` — never hand-edit those).
**Read `CLAUDE.md` first every session — it carries the hard rules.**

---

## ⚡ LATEST (end of June 8 session — read this first)
- **Canonical framing is now "built first for RESIDENTIAL REMODELERS"** (first market; company = small & mid-sized businesses). Updated in `CLAUDE.md`, `BRAND_MESSAGING.md`, `README.md`. NOT "trades first" anymore.
- **Deleted the old bolted-on design system** `_ds/branded-flow-design-system-7acc3afe…` (the stale v1/remodeler/SoCal/sky-teal/old-modules one that was attached as a dependency). ⚠️ It can REGENERATE while the old "branded+Flow Design System" **skill stays attached to this project** — durable fix is for Jen to **detach it in project settings**. This project's own system = `BrandedFlowDesignSystem_58fa26`.
- **OPEN cleanup:** the in-project handoff packages (`design_handoff_complete/`, `design_handoff_live_site/`) keep full COPIES of the design system → double-counts cards (~60 vs ~30, duplicate "Brand Guidelines" starting point). Offered to remove the in-project copies; awaiting Jen's OK. (They're already downloadable.)
- **OPEN:** the website artifact + handoffs still say **"Trades First"** in spots — sweep to "Residential Remodelers" when Jen confirms.
- **Made `branded+Flow — Website (offline).html`** — standalone self-contained export (delivered for download).

---

## 🔒 CANONICAL SPEC (what every new artifact must conform to)

**Product / positioning (copy gate = `BRAND_MESSAGING.md`):**
- branded+Flow = an **AI-powered front office + operating layer for small & mid-sized businesses, built first for residential remodelers.** Remodelers are the **first market**, not the whole mission (not SoCal-only, not $5M-only — those are RETIRED).
- **Five pillars:** Answer (AI receptionist) · Triage (daily comms) · Follow-up · Visibility/Presence · **the Hub**.
- Tagline **Brand. Automate. Nurture.** (periods, never reordered). Promise: *"The work you're already doing becomes the system that moves you forward."*
- **DEPRECATED — never use:** old module names (Brand Build / Contact Core / Field Flow / Legacy Loop), "$5M+ custom home builders", "Southern-California-only", "marketing agency", "front-of-house AI employee" (receptionist-only).
- Voice: direct, plain, calm authority, anti-hype. No emoji. No exclamation points. Em dash for pauses. Emphasis = flat teal, one phrase per section.

**Visual (truth = the dark DS: `colors_and_type.css` + `motion_and_space.css` + `light_theme.css`):**
- **Dark-first brand** — `#141414` canvas, white text, single teal accent (`#21B9B2` flat / `#2BE9D9` bright). Poppins everywhere (headings cap weight 400), JetBrains Mono eyebrows. Small radii, hairline borders, the 315° teal signature gradient (single-glyph `+` only).
- **Light is a COMPLEMENT, not a replacement.** The approved look = **dark base with a few light `.bf-light` contrasting bands** woven in (the model is `branded+Flow - Website.html`). NOT all-cream, NOT flat all-dark. Jen confirmed this repeatedly — do not flip the whole brand light OR strip all light.
- **Buttons:** the liquid-gradient `.btn` system (primary/bright/mint/ghost/outline/quiet) — never flat placeholders.
- **MOTION is non-negotiable** (CLAUDE.md Rule #1): every client-facing artifact ships gold-standard motion; reduced-motion honored via visible-by-default + failsafe.

---

## 📍 WHERE THINGS ARE

**This project (the workshop):**
- **Default file = `branded+Flow - Brand Guidelines.html`** — the full spec in one doc (the only `@startingPoint`).
- Tokens: `colors_and_type.css`, `motion_and_space.css`, `light_theme.css`, `styles.css`. Docs: `README.md`, `BRAND_MESSAGING.md`, `CLAUDE.md`, `SKILL.md`.
- Specimens: `preview/` · `templates/` · `ui_kits/website/` · `assets/`.
- **`archive/`** — built deliverables moved out of the default view (still intact): `branded+Flow - Website.html` (dark + light bands), Laptop Showcase, Brand one-sheet, Brand Motion Reel, the 5 How-It-Works explainer videos + their `.jsx` engines, `animations.jsx`, `image-slot.js`. Archived files use `../` relative links (for the archive folder).
- Handoff packages: **`design_handoff_complete/`** (the one to use — everything, repo-structured, links fixed for `DESIGN SPEC/`), plus `design_handoff_live_site/` (live-site-only instructions).

**Canonical repo = `JenCW/brandedflow-v2`** (I have READ-only GitHub access; I CANNOT push). Verified June 8:
- ✅ The design system **is already in the repo** at `_platform/foundation/brand/DESIGN SPEC/` — website, Brand Guidelines, all motion files, tokens, light_theme, preview/templates/ui_kits/assets — plus `BRAND_MESSAGING.md` + `BRAND_GUIDELINES.md` + `tokens.css` at the brand root.
- ❌ The **live marketing site** (`business-os/marketing/marketing-site/`) is NOT updated — still old remodeler/cream copy + cream design. Outstanding work.
- ⚠️ Repo's `DESIGN SPEC/README.md` already said "built first for residential remodelers" — now matches our canonical (good).

---

## ⏭️ OUTSTANDING / NEXT
1. **Update the live marketing site** — apply `design_handoff_complete/live_site_update/README.md` via Claude Code: rebrand to **dark base + light contrasting bands** (match `branded+Flow - Website.html`) and fix positioning copy to **remodelers-first / five pillars** (drop $5M/SoCal/old modules). This is the main pending deliverable.
2. **Commit path:** I can't push. Hand `design_handoff_complete/` to **Claude Code** (drop next to the clone → "read `design_handoff_complete/README.md` and apply it") — it places files + commits; Jen reviews the diff.
3. If reconciling `BRAND_GUIDELINES.md` in the repo: align its product section to the five pillars.

---

## ⚙️ GOTCHAS
- HTML-entity strings (`&mdash;`/`&rsquo;`) do NOT decode in JS string props — use unicode (`\u2014`/`\u2019`); entities are fine only in JSX text children.
- Preview screenshots render from page-top regardless of scroll, and throttle rAF — to inspect a beat, set `localStorage['<persistKey>:t']` + reload, or use `fork_verifier_agent`.
- `run_script` rejects file paths containing `+` — use `str_replace_edit` for `branded+Flow …` files.
- After any DS edit, run `check_design_system` (should be clean: ~30 cards, single starting point, tokens under `.bf-light` scope noted).

---

## 📜 RULES (full text in CLAUDE.md)
1. Motion is non-negotiable. 2. Use the approved system, never invent (copy → `BRAND_MESSAGING.md`).
3. Canonical = repo `brandedflow-v2`; nothing's true until committed back (Jen approves). 4. Read WRAP first, update last.
5. Work until the objective is reached; ask only at a real fork.
