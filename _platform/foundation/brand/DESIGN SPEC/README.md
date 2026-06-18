# branded+Flow — Design System (v3)

An AI-powered front office and operating layer for small & mid-sized businesses — built first for residential remodelers.

Tagline: **Brand. Automate. Nurture.** — three beats, periods, never reordered.

Long form: *The work you’re already doing becomes **the system that moves you forward.***

---

## The company

**branded+Flow** (often written `branded+flow` in body copy). Founded and run by **Jennifer Cortez-Walters**. A done-for-you AI front office: it answers every call, triages the day’s communications, follows up on every lead, keeps the business visible, and lands it all in one Hub — so the work an owner is already doing becomes the system that moves them forward.

**Audience:** Small & mid-sized, owner-led businesses — residential remodelers first. The company is **not** SoCal-only or $5M-only; residential remodelers are the first market, not the whole mission.

## Product — five pillars, one front office (use these exact names)

| Pillar | Role |
|---|---|
| **Answer** | AI phone receptionist — answers 24/7, qualifies new inquiries, books appointments, takes messages, posts to the Hub |
| **Triage** | Daily comms — email, voicemail, forms, and owned-lead texts turned into one prioritized list with next steps |
| **Follow-up** | Fast response + multi-touch nurture so opportunities don’t vanish when the owner is busy |
| **Visibility** | Website, Google Business, reviews, and social kept moving — without turning the owner into a marketer |
| **The Hub** | One responsive dashboard — calls, leads, tasks, approvals, posts, and the next step on each |

**Retired framing (flag if you see it):** the old module names **Brand Build / Contact Core / Field Flow / Legacy Loop**, "residential remodelers in Southern California" / "$5M+ custom home builders" as the only audience, and "marketing agency." Copy truth lives in `BRAND_MESSAGING.md`.

Retired names (flag if you see them): "SiteSignal", "SiteSync", "the CRM", "the referral program", "branded+Flow core".

## Pricing

A managed retainer for the AI-powered front office — no SaaS seats, no self-run setup, no public tiers. **Do not show dollar amounts or tiers in any artifact** until finalized; priced on a call.

---

## Sources (canonical, in priority order)

1. **`foundation/brand/tokens.css`** in the brandedflow monorepo — single source of truth for every color, font, spacing, motion value. The `colors_and_type.css` in this bundle is a mirror.
2. **`5-build/websites/brandedflow/`** — the live marketing site that proves the tokens in production. If this disagrees with anything written here, the live site wins.
3. **`foundation/brand/BRAND_GUIDELINES.md`** — plain-language brand doc.

The bundle is a handoff package — a snapshot you can drop into Figma, send to a designer, or use to bootstrap a new surface. The repo is canonical; this bundle re-syncs from it.

---

## Wordmark rule

**Logo lockup: `branded+Flow` — brand-case, tight, no spaces around the `+`. `branded` is thinner/slightly smaller; `Flow` is thicker/slightly larger; the cyan `+` is tucked tight.

## Content fundamentals

**Voice**

- Direct, plain, measured. Short sentences.
- Specific beats abstract. Calm authority.
- Jennifer's real voice — passionate about branding and automation, allergic to marketing-speak and AI hype.
- Owner-first — the buyer is a busy operator still carrying the calls, follow-up, admin, and visibility themselves. Meet them there.

**Casing**

- Product name in body copy may stay `branded+Flow`.
- Logo/title lockup must be `branded+Flow` in the compressed brand-case wordmark treatment.
- Pillar names proper case: **Answer**, **Triage**, **Follow-up**, **Visibility**, **the Hub**
- Eyebrows / labels: ALL CAPS with wide tracking (`0.14em` mono / JetBrains Mono)

**Point of view**

- "You" for the business owner (the reader). "We" for branded+Flow.
- First person ("I") reserved for founder sections — Jennifer's direct voice.

**Emoji & special chars**

- **No emoji. Ever.** Hard rule.
- Em dash (`—`) heavily used as a pause / aside, replacing commas.
- `+` in the wordmark is typographically styled — never "and".
- Ampersand (`&`) fine in lists.
- No exclamation points. No rhetorical questions.

**Numbers & claims**

- Every stat must cite a source (NAHB, Houzz, Procore TEI, Buildertrend, Lindgaard) or be flagged as illustrative.
- Plain numbers: `3 weeks`, `2-year`, exact figures — not "several" or "many." No dollar amounts until pricing is finalized.

**Emphasis = flat teal, no italic, no weight bump**

- One emphasis phrase per section, 2–4 words max.
- Color does the work — set the word in `--accent-bright` (`#2BE9D9`).
- Never italicize. Never bold the same word that's already teal.

**Reference lines (production voice)**

- "The work you’re already doing becomes the system that moves you forward."
- "Every call answered. Every lead in the Hub."
- "Built first for residential remodelers."
- "One system. No vocabulary lesson."
- "Straightforward. No surprises."
- "You do the work. We do the rest."

**Language to avoid**

- Start-up voice, dashboard-speak, hype words ("unlock", "game-changer", "transform your business")
- "AI" used as a feature (the brand is anti-AI-hype — automation is the word)
- Corporate boilerplate, rhetorical questions

---

## Visual foundations

**Aesthetic direction:** Dark editorial + teal — premium, calm, anti-slop. Reads like a thin editorial magazine printed in dark mode: generous whitespace, single-family Poppins set with thin tracking, one teal accent moment per viewport, hairline borders. It feels **drafted**, not templated. Custom home builders with $5M+ budgets read trade journals and architectural monographs — the aesthetic meets them there.

### Colors

Full palette in `colors_and_type.css`. Summary:

- **Surfaces (dark-first):** `#141414` primary canvas · `#1C1C1A` elevated · `#242422` soft · `#0E0E0E` deep well · `#0A0A0A` footer / chrome
- **Text on dark:** `rgba(255,255,255,0.98 / 0.82 / 0.60 / 0.40)` — primary / secondary / muted / faint
- **Accent (teal):** `#21B9B2` flat (eyebrows, structural marks, hovers) · `#1CA19E` hover · `#2BE9D9` bright (emphasis on words) · `#80F2E8` highlight · `#094856` deep (gradient endpoints, button text shade)
- **Accent gradient (the brand mark):** `linear-gradient(315deg, #094856 0%, #147D81 22%, #2BE9D9 50%, #20B4AE 78%, #094856 100%)`. Dark-light-dark along the anti-diagonal — deep teal anchors the **bottom-left** and **top-right** corners with bright mint-cyan through the midline. The gradient itself — not the flat tone — is the signature.
- **Borders:** `rgba(255,255,255,0.10)` standard, `0.18` strong.

Rules:
- Accent is typographic and hairline only — emphasis words, eyebrows, ticks. Never wallpaper a full surface with teal.
- Gradient-clipped text is **reserved for single-glyph use** (the `+` in `branded+flow`). Never `-webkit-background-clip:text` across multi-character text — the dark gradient ends bite into letterforms on dark backgrounds.
- Never use red, purple, green, orange. The palette is one neutral scale + one accent.

### Gradient accent stops

Add these explicitly to the color guideline and any design handoff:

| Stop | Color | Role |
|---|---:|---|
| 0% / 100% | `#094856` | deep teal gradient endpoints |
| 22% | `#147D81` | mid-deep transition |
| 50% | `#2BE9D9` | bright cyan centerline |
| 78% | `#20B4AE` | mid-bright return |
| Hover 0% / 100% | `#073A45` | darker interactive endpoint |
| Hover 22% | `#116B6F` | darker mid-deep |
| Hover 50% | `#25CDBF` | hover bright center |
| Hover 78% | `#1B9E98` | hover mid-bright |

Rule: gradient is a signature accent, not wallpaper. Use it for the plus mark, one hero accent, one divider, or one CTA treatment. Flat teal handles normal UI states.

### Visual language — icons, images, diagrams

- Icons: outline only, 2.25px stroke, round caps/joins, 24/40/64px sizes.
- Images: architectural/jobsite/materials/plans/hands/light. Dark editorial treatment, thin border, slight desaturation.
- Diagrams: boxes, hairlines, mono labels, one teal active node.
- Never use random stock illustrations, emoji, cartoon icon sets, or mixed icon styles.

See `preview/visual-icon-image-system.html`.

### Wireframe templates

Reusable document layouts are included in `preview/wireframe-templates.html` for:

- One-page overview
- Case study
- Report / dashboard
- Process / SOP
- Proposal page
- Client portal screen

Use these as document templates: keep the hierarchy, swap the content.

### Type

**One sans family: Poppins.** Poppins carries display, headings, body, UI, and emphasis.

- **Weight rule (v3):** all headings cap at weight **400**. Body weight **300**. No italic in production copy. Emphasis = flat teal at the **same weight** as surrounding text.
- Display / hero → 400, large size, tight tracking
- H1 → 400
- H2 / H3 → 400
- UI / nav → 500 (only place a heavier weight appears)
- Body → 300 (default)

**Pixel mono: JetBrains Mono** (with `Courier New` fallback). 10–14px only. Eyebrows, counters, operational labels, metadata. Wide tracking (`0.14em`), none.

No serif. No second sans. No italic emphasis. Differentiation is size + tracking + color — not weight gymnastics.

### Spacing / rhythm

- 4px base scale (`--space-1` → `--space-40`).
- Section rhythm: `clamp(96px, 12vw, 180px)` padding vertical for large sections.
- Hairline dividers (`1px` at 10–18% white opacity) separate everything — no heavy rules.
- Break the symmetric grid at least once per page (canonical: editorial spreads — 12-col with offset row drops).

### Backgrounds

- Primary surface is flat dark (`#141414`).
- Alternate `bg-primary` ↔ `bg-elevated` section by section for rhythm.
- Radial accent glow used sparingly: `radial-gradient(ellipse 80% 60% at center, var(--accent-subtle), transparent 65%)` behind name moments.
- No stock illustrations, no full-bleed gradient backdrops, no blurred blobs.

### Animation

- Branded easing: `cubic-bezier(0.22, 1, 0.36, 1)` (`--ease-brand`).
- Entries: `opacity 0 → 1` + `y 16–24px → 0` over `0.7–0.9s`, staggered `0.1–0.15s`.
- Scroll reveal via IntersectionObserver + `.reveal` / `.reveal-left` / `.reveal-right` classes.
- Hero uses GSAP for a "merge" animation (two orbs converge on a central point).
- `prefers-reduced-motion`: **strictly honored** — all transforms fall back to `none`, all transitions to `none`.

### Hover states

- **Links / nav:** color shift from `var(--fg2)` → `var(--fg1)` (no underline, no glow).
- **Buttons:** `var(--accent)` background fill + color invert. `translateY(-2px)` on dark theme only.
- **Cards (pricing):** background shift to `--bg-soft`, `translateY(-4px)`, `shadow-card`.
- **Images:** scale to `1.03` over 1.2s, grayscale `15% → 0%`.

### Press / focus

- Press: `translateY(0)` (returns to baseline), `box-shadow: none`.
- Focus visible: `outline: 2px solid var(--accent)` + `outline-offset: 3px`, radius `2px`.

### Borders & radii

- **Radii are small.** `--radius-sm: 2px`, `--radius-md: 6px`, `--radius-pill: 999px` (pills only on nav CTAs). Nothing rounder than 12px.
- Pricing cards are **rectangular** — hairline border, no corner rounding. Accent mark is a 2px × 32px teal bar at top-left.
- Images: square corners. No rounded photos.
- **No drop shadows on buttons or cards** (except hovered pricing cards — `0 20px 48px rgba(0,0,0,0.40)`).

### Transparency & blur

- Header on scroll: `background: rgba(0,0,0,0.92)` + `backdrop-filter: blur(12px)`.
- Selection: `background: var(--accent); color: var(--bg-primary)`.
- Borders use white at low alpha (`rgba(255,255,255,0.10–0.18)`) rather than solid greys.
- No glassmorphism, no frosted card interiors.

### Imagery treatment

- Photos: `grayscale(15–55%) contrast(1.04) saturate(0.85–0.95)` — desaturated, cinematic.
- Real work, not stock — job sites, trade craft, finished projects, the shop or storefront. **No lifestyle stock, no model smiles.**
- Aspect ratios: `4/5` editorial, `5/4` hero secondary, `4/3` default card.
- Brand tint overlay — teal at `0.10–0.18` opacity, `mix-blend-mode: soft-light`. Use sparingly.

### Cards

- Rectangular, near-square corners (`2–6px`).
- `1px solid var(--border)` hairline.
- Internal padding: `clamp(40px, 5vw, 72px)` (pricing scale).
- No shadow by default. Hover: `shadow-card`.
- Top-left accent bar (2px × 32px teal) marks the card as a "plate."

### Layout rules

- Fixed header (`z: 1000`) with backdrop blur on scroll.
- `--content-max: 1100px` for content, `1320px` wide, `720px` narrow editorial.
- Editorial columns: `0.85fr 1fr` or `1fr 1.2fr` — never 50/50.
- Section dividers = hairline `1px solid var(--border)`, no margin.

---

## Iconography

The branded+Flow codebase uses **tick marks, leader lines, and technical-drawing primitives** rather than a traditional icon set. No icon font, no Lucide, no Heroicons by default. The visual vocabulary is drafting-studio, not app-store:

- **Tick mark** — `32px × 1px` teal bar (`<span class="tick" />`). Prefixes every eyebrow label.
- **Corner registration brackets** — small L-shaped marks at container corners.
- **Leader lines** — thin hairlines with terminal dots, connecting diagrammatic elements.
- **Surveyor's crosshair** — `+` at the center of circular diagrams.
- **Dashed rings** — `stroke-dasharray: 0.4 1.2`, rotating slowly.
- **Tick marks on rings** — every 15°, heavier at cardinal points.

When a literal icon is needed (buttons, nav), it's a minimal inline SVG with `1.5px` stroke, `var(--accent)` color, no fill. Closest CDN match if substituting: **Lucide** (`lucide.dev`).

**Emoji:** NEVER. Hard rule.
**Unicode:** em dash (`—`) and middle dot (`·`) as editorial separators. Nothing else.

---

## Visual artifacts

This bundle ships **no static brand-visual PNGs**. The earlier `assets/brand-visual.png` and `assets/brand-guideline-visual.png` were rendered against an older v1/v2 palette (cream + gold + Poppins) that no longer matches the live system, so they were removed.

Current visual references live in two places:

- **`preview/*.html`** — live HTML specimens for color, type, surfaces, components, and the wordmark. Open any of them in a browser; they pull from `colors_and_type.css` and render the v3 system as-shipped.
- **The live site itself** — `5-build/websites/brandedflow/` in the monorepo (and `www.brandedandflow.com` in production).

Other assets in `/assets`:

- `logo.png` · `logo-vector.svg` — primary wordmark (transparent white, for dark surfaces)
- `business-card-front.png` · `business-card-back.png` — business card artwork

---

## Index

Root-level files:

- **`README.md`** — this file
- **`SKILL.md`** — Claude Code / Agent Skills prompt for designing in-brand
- **`colors_and_type.css`** — canonical CSS variables (mirror of `foundation/brand/tokens.css`)
- **`assets/`** — logos and business cards
- **`preview/`** — HTML specimens for type, color, spacing, components, and the wordmark
- **`fonts/`** — JetBrains Mono pixel-mono font file (Poppins is loaded from Google Fonts via `colors_and_type.css`)
- **`ui_kits/website/`** — full marketing-site UI kit (homepage, sections, header/footer, CTAs)

---

## What changed in v3

For anyone working from an older copy of this bundle:

- **Single typeface = Poppins.** Display, headings, body, UI, and emphasis use Poppins.
- **Dark canvas, not cream.** `#141414` page · `#1C1C1A` card. The old `#F5F0E8` cream is retired.
- **Teal accent, not gold.** `#21B9B2` flat / `#2BE9D9` bright / `#80F2E8` highlight. The old `#C9A84C` and `#E8BD00` golds are retired.
- **Headings cap at weight 400.** Emphasis is flat teal, never italic, never weight-shifted.
- **Audience is small & mid-sized businesses, built first for residential remodelers** (older docs said "$5M+ custom home builders" or "residential remodelers, SoCal-only" — both retired).


## Final pass notes
- Brand logo lockup is preserved as approved; do not alter `brand-logo-lockup.html` or logo assets without approval.
- Header and pricing-card CTAs now reuse the approved component button surfaces.
- Type display, eyebrow, families, and scale pages were rebuilt with less condensed spacing and larger, smoother body copy.

### Component microcopy readability

Use these minimums for small text around component headlines, especially rotating headlines:

- **Eyebrow / kicker above headline:** 14px, line-height 1.4, letter-spacing 0.08em, weight 600.
- **Subheadline / helper text below headline:** 18px, line-height 1.55, weight 400, max-width 62ch.
- Do not use 10-11px mono text for meaningful sentences. Reserve tiny mono only for labels/counters that are not required reading.

- Flow lowercase l optical correction: keep the approved `branded+Flow` lockup unchanged, but reduce only the lowercase `l` by half of the prior overshoot so it no longer reads taller than the capital `F`.

- Type display proportion correction: `type-display.html` display headlines must stay closer to the approved `type-scale.html`; display is strong, not oversized.

## Button system update

Approved button set now includes five reusable options:

- **Primary:** exact brand-color liquid gradient using Ink `#052229`, Teal `#21B9B2`, Bright Cyan `#2BE9D9`, and Cyan Light `#80F2E8`.
- **Bright:** louder cyan action button for moments that need more visual energy.
- **Mint:** softer bright button for secondary emphasis.
- **Ghost:** shaded dark surface with the same face highlight and shadow logic as the rest of the set.
- **Outline:** teal-tinted surface; this is the approved header CTA treatment.

Button rule: every button must use the same face-shading model: top glint, lower shade, hard vertical cast shadow, and hover lift. Header CTAs use the approved Outline button. Pricing/component card CTAs use the approved Primary button.



## Latest visual/component corrections
- Component numbered-list secondary numbers are readable and animated with the accent gradient.
- Adjacent numbered-list headings now carry a visible accent bar/underline.
- Pricing/card dollar amounts use the same surface/shadow language as approved buttons.
- Card and button shadows use a 45-degree down-right cast shadow; no top-shadow behavior.
- Rotating-headline eyebrow/subheadline text is proportional and readable, with accent text shadows.
- spacing-shadows.html now visibly demonstrates shadow levels on dark surfaces.
- Type preview pages use the proportional Poppins scale; display is reduced from the oversized version.
- Added mascot-icon-theme.html with the recommended Signal Sprite running visual theme.


## Final correction notes
- Approved logo lockup was not changed.
- Button system now includes primary, bright, flash, mint, ghost, and outline options with consistent face shading and stronger 45-degree hard shadows.
- Header CTA and pricing/component CTAs use the approved button system.
- Numbered-list secondary number animation triggers only on hover.
- Pricing dollar amounts use the same gradient/shadow UI language as approved buttons.
- component-rotating-headline variants B and C secondary text is larger and readable.
- Body and small body type are larger throughout the type pages.
- Mascot concept removed. Visual theme is now Flow Line + Signal Tile, with Site Pulse as builder-specific support.
