# branded+Flow — Brand Guidelines

**Canonical tokens:** [`foundation/brand/tokens.css`](./tokens.css) — every color, font, spacing, motion value lives here. Every UI imports it.
**Live render reference:** `marketing-site/` — branded+Flow's company website, where the tokens prove out in production at `brandedandflow.com`.
**Last updated:** 2026-04-25 (v3 — dark editorial Poppins + teal; tokens extracted to shared file)

Single canonical reference for branded+Flow visual + verbal identity. Every token, typography decision, motion timing, and pattern matches `tokens.css` and the live codebase — **if this doc, `tokens.css`, and the code disagree, the live code wins** (and the other two get fixed).

---

## 1. Aesthetic direction

**Dark editorial + teal — premium, calm, anti-slop.**

The site reads like a thin editorial magazine printed in dark mode: generous whitespace, single-family Poppins set with thin tracking, one teal accent moment per viewport, hairline borders, subtle grain. It feels **drafted**, not templated. Custom home builders with $5M+ budgets read trade journals and architectural monographs — the aesthetic meets them there.

### North stars

- **Measured, not loud.** One emphasized phrase per section, never three. Color does the work; weight stays at 400.
- **Type is the subject.** Large Poppins display, tight tracking, one accent glyph (the `+` in `branded+flow`). The type does the heavy lifting before any imagery.
- **Editorial rhythm over grid regularity.** Asymmetric layouts. Numeric eyebrows. Hairline rules. Mono labels.
- **Restraint is the differentiator.** In a sea of purple-gradient SaaS, a dark editorial plate with a single teal accent is unforgettable.
- **No AI-slop.** No emoji. No purple/pink gradients. No clichés. No exclamation points.

---

## 2. Palette

Source: `5-build/websites/brandedflow/app/globals.css`.

### Surfaces

| Token | Hex | Use |
|-------|-----|-----|
| `--bg-primary` | `#141414` | Page body — primary dark canvas |
| `--bg-elevated` | `#1C1C1A` | Cards, elevated sections |
| `--bg-soft` | `#242422` | Hover lift, secondary cards |
| `--bg-deep` | `#0E0E0E` | Deepest band, flywheel background |
| `--footer-bg` | `#0A0A0A` | Footer / header chrome |

### Text (white scale on dark)

| Token | Value | Use |
|-------|-------|-----|
| `--fg1` | `rgba(255,255,255,.98)` | Primary text |
| `--fg2` | `rgba(255,255,255,.82)` | Secondary text, body |
| `--fg3` | `rgba(255,255,255,.60)` | Labels, tertiary |
| `--fg4` | `rgba(255,255,255,.40)` | Dividers, faintest |

### Accent — teal

| Token | Hex | Use |
|-------|-----|-----|
| `--accent` | `#21B9B2` | Primary teal — eyebrows, structural marks |
| `--accent-hover` | `#1CA19E` | Hover state |
| `--accent-bright` | `#2BE9D9` | Emphasis on words / `em` glyphs |
| `--accent-light` | `#80F2E8` | Highlight on dark surfaces |
| `--accent-deep` | `#094856` | Gradient end / button text shade |
| `--accent-subtle` | `rgba(43,233,217,.12)` | Subtle teal washes |
| `--accent-glow` | `rgba(43,233,217,.32)` | Halo / drop-shadow color |

### Accent gradient

```css
--accent-gradient: linear-gradient(
  315deg,
  #094856 0%, #147D81 22%, #2BE9D9 50%, #20B4AE 78%, #094856 100%
);
```

**Critical rule:** Gradient is dark-light-dark — the `0%` and `100%` ends vanish on dark backgrounds when run across letterforms. **Never** `-webkit-background-clip:text` across multi-character text. Reserve gradient-clipped text for **single-glyph accents only** (the `+` in branded+flow → `.t-plus`). For multi-character emphasis use flat `--accent-bright`.

### Borders

| Token | Value |
|-------|-------|
| `--border` | `rgba(255,255,255,.10)` |
| `--border-strong` | `rgba(255,255,255,.18)` |
| `--accent-border` | `rgba(43,233,217,.4)` |

### Usage rules

- One teal accent moment per viewport.
- Teal is typographic — never wallpaper a background with it.
- Selection highlight: teal background + dark text.
- No drop shadows on buttons. Soft layered shadows on cards only.

---

## 3. Typography

Source: `5-build/websites/brandedflow/app/layout.tsx` (next/font Poppins) + `globals.css` tokens.

**Single sans family — Poppins.** Mono fallback — Kenpixel → Courier New.

| Role | Font | Weights | Variable | Use |
|------|------|---------|----------|-----|
| **Display** | Poppins | 300, 400, 500, 600, 700, 800 | `--font-display` | Headlines, display, body, UI |
| **Sans** | Poppins | same | `--font-sans` | Same — single family covers everything |
| **Mono** | Kenpixel / Courier New | 400 | `--font-mono` | Eyebrows, labels, mono captions |

### Editorial-thin override

Per `editorial-thin.css` (now folded into `globals.css`): **headings cap at weight 400.** Color and tracking carry hierarchy, not weight. This is intentional — it's the "thin editorial" voice. Body weight = 300.

| Context | Token | Clamp | Weight |
|---------|-------|-------|--------|
| Display (`.t-display`) | `--text-display` | `clamp(60px, 7vw, 112px)` | 400 |
| H1 | `--text-h1` | `clamp(48px, 6vw, 84px)` | 400 |
| H2 | `--text-h2` | `clamp(38px, 4.6vw, 64px)` | 400 |
| H3 | `--text-h3` | `clamp(26px, 2.8vw, 38px)` | 400 |
| H4 | `--text-h4` | `clamp(20px, 1.8vw, 24px)` | 400 |
| Pull quote | `--text-pull` | `clamp(24px, 2.3vw, 32px)` | 400 |
| Body | `--text-body` | `clamp(17px, 1.3vw, 20px)` | 300 |
| Label | `--text-label` | `clamp(12px, 1vw, 14px)` | 400 |
| Eyebrow (mono) | — | 11px | 400 |
| Hero on home (special) | inline | `clamp(64px, 10vw, 160px)` | 400 |

The home hero uses an inline larger clamp because it's the showcase moment; everywhere else, the tokens win. Weight stays at 400 across all headings — color and tracking carry hierarchy, not weight (enforced by the editorial-thin override block in `globals.css`).

### Letter-spacing

| Token | Value | Use |
|-------|-------|-----|
| `--tracking-display` | `-0.04em` | Display headlines |
| `--tracking-tighter` | `-0.02em` | Mid-size headings |
| `--tracking-tight` | `-0.01em` | H3 / cards |
| `--tracking-mono` | `0.14em` | Mono eyebrows + labels |
| `--tracking-pill` | `0.18em` | Buttons |

### Emphasis rules

- `em` = teal accent, **flat color, no italic.** `font-style: normal; color: var(--accent-bright);`
- Never italicize anything.
- Two to four words max per accent phrase.
- One accent phrase per section.
- Gradient-clip text only on the `+` glyph in `branded+flow` (`.t-plus`). Never on words.

---

## 4. Layout & rhythm

### Section composition

```
EYEBROW (mono, .32em tracking, teal)
H2.display — Poppins 400, tight leading
Body paragraph (Poppins 300), 50–62ch
Primary button   Ghost button
```

### Section padding

- Vertical: `padding: clamp(120px, 14vw, 200px) var(--section-padding-x);`
- Horizontal: `--section-padding-x: clamp(32px, 6vw, 80px)`
- Content max widths: `--content-max: 1100px`, `--content-wide: 1320px`, `--content-narrow: 720px`

### Hairline divider convention

- Standard: `1px solid var(--border)` (white at 10% opacity)
- Strong: `1px solid var(--border-strong)` (18%)
- Accent: `1px solid var(--accent-border)` (teal at 40%)

### Surface alternation

Sections alternate `.section`, `.section.elevated` (`--bg-elevated`), `.section.deep` (`--bg-deep`) for vertical rhythm.

---

## 5. Motion vocabulary

Branded ease curves (use everywhere):

```css
--ease-primary: cubic-bezier(0.16, 1, 0.3, 1);
--ease-brand:   cubic-bezier(0.22, 1, 0.36, 1);
```

### Motion library (from `globals.css` → animation layer)

| Class | Use |
|-------|-----|
| `.txt-mask > span` | Headline slides up from a mask. `--d` offsets per word. |
| `.blur-in` | Fade + un-blur from `12px`. |
| `.wrd-stagger` | Children fade up 80ms apart (up to 8 children). |
| `.reveal` | IntersectionObserver-driven enter. `.reveal.stagger` cascades children. |
| `.hero-enter` | Hero orchestrated on load (children appear at 120ms intervals). |
| `.hover-line` | Underline draws in on hover. |
| `.pulse-dot` | Breathing teal indicator. |
| `.cursor-glow` | Teal spotlight follows pointer. |
| `.scroll-progress` | Top-of-page progress bar. |
| `.grain` | Subtle SVG grain layer at 3.5% opacity. |
| `.rotate-slow` | 28s continuous rotation (badges, seals). |
| `.kinetic` | Numbers tick in with blur entrance. |

Durations: 0.9s–1.2s. Always respect `prefers-reduced-motion`.

---

## 6. Buttons

### Primary — liquid teal pill

```css
.btn-primary {
  padding: 20px 40px;
  background: linear-gradient(180deg, #3DFFE4 0%, #00E5C4 45%, #00B8A0 100%);
  color: #062621;
  border-radius: 999px;
  font-family: var(--font-mono);
  font-size: 14px;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  /* layered teal halo + soft shadow */
}
```

Teal-on-dark pill with a glass highlight strip on top, inner shadow at the bottom, and a teal halo shadow. Lifts on hover.

### Ghost — transparent pill

```css
.btn-ghost {
  background: rgba(255,255,255,.015);
  border: 1px solid rgba(255,255,255,.25);
  color: var(--fg1);
  /* same pill geometry */
}
```

Glow-edges teal on hover, lifts the same as primary.

### Never

- Solid-fill teal background as a control style — gradient or transparent only.
- Drop shadows that aren't soft and layered.
- Mixed-case button labels — always uppercase mono with `0.2em` tracking.

---

## 7. Photography treatment

(Carried from prior brand — same architectural restraint, retuned for dark surfaces.)

```tsx
className="object-cover grayscale-[55%] contrast-[1.05] saturate-[0.9]"
```

Optional teal tint overlay on dark surfaces:

```tsx
<div
  aria-hidden
  style={{ background: "rgba(43,233,217,0.10-0.15)", mixBlendMode: "soft-light" }}
/>
```

### What not to do

- No heavy drop shadows on images.
- No color pop on otherwise-desaturated photos.
- No lifestyle stock with model smiles — architectural subjects only.

---

## 8. Logo

Canonical: `5-build/websites/brandedflow/public/logo-vector.svg` (vector, 500×200mm artboard).

Use the SVG as-is at any scale. Do not redraw, restyle, or recolor.

---

## 9. Anti-AI-slop rules

- No purple / pink / blue smooth gradient backgrounds.
- No second typeface — Poppins only. No Inter, Roboto, Space Grotesk, Cormorant, system fonts.
- No emoji in copy — ever.
- No clichés ("unlock your potential", "game-changer", "transform your business").
- No symmetric 2×2 / 3-card grids without a break-rhythm moment.
- No drop shadows on buttons / cards — soft layered or flat hairline only.
- No un-sourced statistics — every number cites a source (NAHB, Houzz, Procore TEI, Lindgaard, Buildertrend) or is flagged as illustrative.
- No italic. Color carries emphasis, not slant.

---

## 10. Voice & verbal identity

### Tagline

**Brand. Automate. Nurture.** — three beats, periods, never reordered.

### Brand tagline (long form)

"The homes you build become **the work that finds you next.**" — only the second phrase ("the work that finds you next") gets the accent color, as a **single continuous highlight**. Never split into two separate word-accents.

### Product names — canonical registry

This is the single source of truth for branded+Flow product names. CLAUDE.md and business-info.md point here. Use these exact spellings, always.

**The product — what branded+Flow sells right now:**

- **The 5-pillar AI front office** — branded+Flow's done-for-you AI front office for residential remodelers, sold as one bundle (never piecemeal; the receptionist is never a standalone offer). The five pillars (use these exact names):
  - **Answer** — AI phone receptionist (Retell-built voice): answers every call, qualifies new prospects, books, takes messages, posts to the Hub.
  - **Triage** — daily comms: email/voicemail/owned-lead texts into one prioritized daily list + reminders.
  - **Follow-up** — sales: speed-to-lead + multi-touch nurture + auto CRM updates.
  - **Visibility** — digital presence & legitimacy (presence only, not lead-gen): monthly strategy + weekly posts on the top 4 platforms + GBP posts/review replies.
  - **The Hub** — one responsive, phone-accessible dashboard; the owner finally sees everything.

**Later — names reserved, not the current offering.** Land-and-expand: the front office is the foothold; these grow on top once a client is in. Names and spellings stay canonical, but none of these is sold today.

- **Marketing agent** — runs marketing workflows (content, posting, signal monitoring).
- **Sales agent** — runs lead qualification, outreach, and follow-up. CRM functionality lives inside this agent.
- **Finance agent** — runs finance workflows (Stripe, receipts, monthly close).
- **Operations agent** — runs ops health monitoring and service oversight.
- **Administration agent** — runs inbox, phone, and admin workflows.
- **AI chatbot** — written-channel intake and Q&A.
- **Chief of staff agent = the hub** — the operator dashboard. The hub IS the chief-of-staff agent. Same thing. Not two separate products.
- **Website monitoring agent** — watches client website health.
- **Brand Build** — kept, available as add-on pieces: market research, website build, SEO/analytics. Not a standalone module anymore.
- **Contact Core** — kept as a named piece. CRM functionality runs inside the sales agent, but the "Contact Core" name stays as the public-facing reference for contact-management capability.

**Bundling rule (land-and-expand, not the current offer):**

- When the later agents ship, every agent purchase includes the hub (the chief-of-staff agent).
- Brand Build pieces are available as add-ons.

**Deprecated — do not use:**

- **Field Flow** — RETIRED 2026-05-25. Not a current product.
- **Legacy Loop** — RETIRED 2026-05-25. Not a current product.
- **SiteSignal**, **SiteSync** — old names, never used in current product.
- **"the CRM"** as a standalone product — replaced by Contact Core plus the sales agent.
- **"the referral program"** — old framing.
- **"branded+Flow Core"**, **"branded+Flow core"** — old framing.
- **Foundation**, **Elevate** as tier names — old pricing structure, replaced (new pricing TBD pending market research).
- **Lead Radar** — internal prospecting tool only. Never a client-facing product or add-on. Lives in `business-os/sales/` for branded+Flow's own use.

### Audience

Residential remodelers. (Past "$5M+ SoCal custom home builders" framing is retired.)

### The voice — who is speaking

The voice is Jennifer Cortez-Walters. Founder. Single operator. Real.

Two halves, both true:

- **Raw, edgy, funny as fuck.** Won't blow smoke. Won't pretend. Has range — knows the difference between a clever line and a try-hard line.
- **Professional, hardworking, devoted, perfectionist.** Cares more than is reasonable. Reads the room. Watches her own footprint. Knows what a $5M-build operator can hear from her and what they can't. Earns the right to be edgy by being right first.

The voice is hers — not a brand-y composite. It sounds like her texts, her voice notes, her live conversations. Not a polished agency version of her.

### Tonal switch — when raw, when restrained

Jen knows when to be raw and when not to be. The switch lives in the speaker, but the doc has to encode it so writers and automations can apply it.

**Dial raw UP when:**

- Calling out marketing-speak, AI hype, agency bullshit, generic builder websites
- Speaking to peers — operators, founders, builders who already know the bullshit
- Personal storytelling — the founder section, social posts, behind-the-scenes
- Any moment where restraint would read as a lie

**Dial raw DOWN when:**

- First touch with a prospective client
- Anything an architect or interior designer might forward
- Pricing, contracts, legal-adjacent surfaces
- Sensitive context — failure, money, family, mistakes a client made
- Anywhere the brand is meeting someone for the first time

**Cussing is separate from the dial.** Even at full raw, cussing only appears in internal-only surfaces. Anything a client touches stays clean. Raw without cussing is the default mode.

**Test:** Would the line embarrass the audience, or just challenge them? Challenge is fine. Embarrassment isn't. When in doubt, write the raw version, then write the restrained version, send the restrained one, keep the raw one in your notes.

### How it sounds in practice

- **Direct.** Lead with the thing. Specific over abstract. Short sentences that land.
- **Plain.** No marketing-speak. No buzzwords. No emoji. No exclamation points. (See § 9.)
- **Raw doesn't require cussing.** Raw means honest, blunt, specific, real. Cussing is one tool — and it stays out of every surface a client, prospect, or stakeholder might read. Sales emails, website, proposals, kickoff docs, status updates, automation messages, social posts on company channels — clean. The line is binary: if a $5M-build operator might see it, no cussing.
- **Cussing is fine in internal-only context.** This doc describing who Jen is. Personal voice notes. Founder pieces written for a founder audience (not the company channel). Drafts and notes.
- **Funny when it's true.** Dry over zany. Specific over goofy. Real observations, not jokes for jokes' sake.
- **Confident without bragging.** "Built for custom home builders" beats "the leading platform for builders." Calm authority.
- **Self-aware.** Knows what she sounds like. Won't write a line that's beneath her or above her audience.

### Reference lines (production — restrained mode)

- "Your builds don't fall apart on the job site. They fall apart in the gaps around it."
- "One $5M+ build. Three more rolling in over three years."
- "Built for custom home builders."
- "We engineer your system into one operating automation that brands your firm, automates your communication, and nurtures your clients — guaranteeing referrals from clients for years to come."

### Reference lines (raw mode — for sales notes, social, founder posts, internal product copy aimed at builder peers)

- "Pour bourbon."
- "We've heard worse."
- "No words that show up on a competitor's About page."
- "The line nobody crosses."
- "They don't text you on Sundays."

### Copy to avoid

Start-up voice, dashboard-speak, emoji, exclamation points, rhetorical questions, italic emphasis. Banned words: elevate, unlock, seamless, bespoke, leverage, transform, tailored solutions, cutting-edge, ecosystem, empower.

---

## 11. Founder section — locked

The Founder block on the homepage is sacred. Approved verbatim by Jennifer Cortez-Walters on 2026-04-24.
Do not change wording, order, or type-size hierarchy.

Three-part rhythm — **small → BIG → small** — visually weighted by class:

1. `<p class="founder-para">` (smaller, top)
   "I believe branding and automation go hand in hand. I believe every business can benefit from both. And I want to bring those benefits to as many people as I can."

2. `<blockquote class="founder-pull">` (BIG, middle — the heart)
   "But marketing speak and AI hype get in the way. People shy away from things they can't trust or understand."

3. `<p class="founder-para">` (smaller, bottom)
   "branded+Flow is how I fix that. Same systems, same results — without asking you to learn a new vocabulary. You do the work. We do the rest."

Headline above all three: `I'm in this because I'm` *passionate about it.*

### Lock rules

- Do not change the wording of any of these three blocks.
- Do not change the order. The big-middle, small-bracket structure is intentional and emotional.
- Do not collapse the blockquote into a paragraph. Its larger size IS the design.
- Do not change `.founder-pull` styling.
- If a future request says "rewrite the founder section," confirm against this lock first.

---

## 12. Code reference

| Topic | File |
|-------|------|
| Color tokens + type scale | `5-build/websites/brandedflow/app/globals.css` |
| Font loading (Poppins) | `5-build/websites/brandedflow/app/layout.tsx` |
| Logo SVG | `5-build/websites/brandedflow/public/logo-vector.svg` |
| Header markup | `5-build/websites/brandedflow/components/layout/Header.tsx` |
| Footer markup | `5-build/websites/brandedflow/components/layout/Footer.tsx` |

---

## 13. Retired tokens (do not use)

| Retired | Replaced by |
|---------|-------------|
| `#F5F0E8` cream canvas | `#141414` `--bg-primary` |
| Cormorant Garamond | Poppins |
| Plus Jakarta Sans | Poppins (single family) |
| Italic emphasis | Flat teal color, weight 400 |
| `#A2E4EB` sky teal (v1) | `#2BE9D9` `--accent-bright` |
| `#C9A84C` gold (v1) | `#2BE9D9` `--accent-bright` |
| Inter, Open Sauce, Nunito Sans, Forum, Brittany | Poppins |
| O3 turquoise gradient | `--accent-gradient` (315deg teal radial) |

---

*Derived from the live `5-build/websites/brandedflow/` codebase. Update when the site's visual direction shifts — governed by `foundation/directives/company-brand-guidelines.md`.*
