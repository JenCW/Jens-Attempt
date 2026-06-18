---
name: brandedflow-design
description: Use this skill to generate well-branded interfaces and assets for branded+Flow, either for production or throwaway prototypes/mocks/etc. Contains essential design guidelines, colors, type, fonts, assets, and UI kit components for prototyping.
user-invocable: true
---

Read the README.md file within this skill, and explore the other available files.

If creating visual artifacts (slides, mocks, throwaway prototypes, etc), copy assets out and create static HTML files for the user to view. If working on production code, you can copy assets and read the rules here to become an expert in designing with this brand.

If the user invokes this skill without any other guidance, ask them what they want to build or design, ask some questions, and act as an expert designer who outputs HTML artifacts _or_ production code, depending on the need.

## Quick orientation

- `README.md` — full brand definition: content fundamentals, visual foundations, iconography
- `colors_and_type.css` — drop-in stylesheet with all tokens (colors, type scale, spacing, shadows, easing). Import this on every artifact.
- `fonts/` — JetBrains Mono (pixel mono, self-hosted). Poppins is loaded from Google Fonts via `colors_and_type.css` — no local font needed for the sans.
- `assets/` — logos, business cards
- `preview/` — small per-concept specimen cards (type, color, spacing, components, brand)
- `ui_kits/website/` — pixel-grade homepage recreation; copy components out of `index.html`

## House rules (non-negotiable)

- **Wordmark.** Logo lockup is `branded+Flow` — brand-case, tight, no spaces. `branded` is thinner/smaller; `Flow` is thicker/larger; the cyan `+` is tucked tight.
- **Dark-first.** `#141414` canvas. Light themes only if explicitly asked.
- **One accent, plus a gradient.** Flat accent `#21B9B2` for inline emphasis (eyebrows, rules, hovers, small icons, focus rings). Bright accent `#2BE9D9` for emphasis on words. For primary CTAs, ticker punctuation, the flywheel mark, and radial glows use the brand gradient `linear-gradient(315deg, #094856 0%, #147D81 22%, #2BE9D9 50%, #20B4AE 78%, #094856 100%)` (`--accent-gradient`) — dark teal anchors the bottom-left and top-right corners, mint-cyan peaks through the midline. The gradient is the hero, not the flat tone. Use both sparingly; one or two accent moments per screen.
- **Component microcopy must be readable.** Eyebrows/kickers above component headlines are 14px / 1.4 / 0.08em / 600. Subheadlines/helper text below component headlines are 18px / 1.55 / 400, max-width 62ch. Do not use 10-11px mono for meaningful sentences.
- **One sans family.** Poppins carries display, headings, body, UI, and emphasis. Loaded weights: 300 → 800. **Headings cap at weight 400.** Body weight 300. JetBrains Mono is the only other face, reserved for 10–14px pixel labels, counters, eyebrows. No serif. No italic emphasis.
- **Emphasis = flat teal at the same weight.** Never italic. Never bold the same word that's already teal. Color does the work.
- **Copy tone:** declarative, second-person, no hype. Contractions OK. No emoji. No AI-speak ("seamless," "unlock," "supercharge"). Read `README.md § Content fundamentals` before writing copy.
- **No hand-rolled SVG iconography.** branded+Flow leans on typography + geometric primitives (ticks, crosshairs, dashed rings, +). If you need a real icon, use Lucide (stroke 1.5px) and flag the substitution.
- **Sparse elevation.** Borders over shadows. Card hover gets a subtle lift; nothing else has shadow.


## Final pass notes
- Brand logo lockup is preserved as approved; do not alter `brand-logo-lockup.html` or logo assets without approval.
- Header and pricing-card CTAs now reuse the approved component button surfaces.
- Type display, eyebrow, families, and scale pages were rebuilt with less condensed spacing and larger, smoother body copy.

- Flow lowercase l optical correction: keep the approved `branded+Flow` lockup unchanged, but reduce only the lowercase `l` by half of the prior overshoot so it no longer reads taller than the capital `F`.


## Added visual/document templates

- `preview/visual-icon-image-system.html` — icons, images, and diagram style.
- `preview/wireframe-templates.html` — reusable page layouts for proposals, reports, case studies, SOPs, and portal screens.
- `preview/color-accent.html` now lists gradient stops and hover gradient stops explicitly.

## Button system update
Use the approved button classes only: `.btn.primary`, `.btn.bright`, `.btn.mint`, `.btn.ghost`, `.btn.outline`. Header CTAs must use the outline surface. Pricing/component card CTAs must use the primary surface. Do not create one-off button shadows or face shading.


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
