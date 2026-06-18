# PRODUCT.md — The Supercomputer Bet

> **⚠️ ARCHIVED / HISTORICAL — NOT THE CURRENT PRODUCT.**
> This doc is the **2026-05-25/26 supercomputer-bet campaign** (a one-time 24-hour
> public revenue bet selling three Stripe digital products). It is **historical** and
> is **NOT the current product**.
> The current, locked product (2026-06-01) is: **a front-of-house AI employee
> receptionist for residential remodelers that does more than answer phones — it
> qualifies leads, nurtures slow ones for months, and handles in-project client calls.**
> For current product truth see `docs/current-state.md` and `.session-topic.txt`.

> Sources: `business-os/sales/source-material/2026-05-25-LAUNCH-claude-runs-my-business.md`,
> `business-os/sales/source-material/launch-week/2026-05-26-launch-content.md`,
> `_platform/foundation/brand/BRAND_GUIDELINES.md`, `_platform/foundation/brand/tokens.css`.
> This file feeds the `impeccable` skill so the landing page design isn't generic.

## Register

**brand** — the landing page IS the product. It's a campaign page during a
24-hour public revenue bet. Visual design carries as much weight as the copy.
Design IS marketing.

## Product

Three digital products, sold via Stripe payment links, delivered by autonomous
Claude through Resend. All live now.

| Tier | Price | Live link | What buyer gets |
|------|-------|-----------|-----------------|
| Kit | $97 | `buy.stripe.com/dRm4gy6Ux6ivgSQdxG53O00` | 100 prospects (CSV) + 3-email cold sequence + Retell intake prompt + Twilio/Cal/Stripe wiring guide. Delivered in 5 minutes. |
| Pro | $497 | `buy.stripe.com/8x23cubaN8qDeKI0KU53O01` | Kit + 500 prospects + Claude runs a 7-day cold campaign on the buyer's list + handles inbound + books calls. |
| Stack | $1,997 | `buy.stripe.com/cNifZg2Eh7mz8mkalu53O02` | Pro + custom Twilio receptionist + auto-populated CRM + 30 days managed agentic ops. 5 slots only. |

## The bet (the narrative wrapped around the products)

Jen Cortez-Walters (founder of branded+flow, solo) handed an autonomous Claude
instance her Stripe, Twilio, Apify, Apollo, Airtable, Resend, Render, and
Netlify keys. Window: **2026-05-25 to 2026-05-26 23:59 PT** (24 hours).
Target: **$50,000 in autonomous revenue selling these three products.**

Live counter at the landing page polls Stripe every 30 seconds. Public,
verifiable, unfakeable. Either the counter ticks or it sits.

## Users (who's buying)

Solo founders + lean B2B operators who:

- Already pay for AI tools (Anthropic / OpenAI / Apollo / Apify / Retell) but
  haven't wired them into a working revenue motion.
- Have heard "agents will run your business" and want proof, not a webinar.
- Will buy at $97 to see the artifact, $497 to delegate the work, $1,997 to
  let Claude run the whole motion for a month.
- Won't sit through a discovery call. The buying decision happens on the page.

## Voice constraints (caveat compliance — critical)

Per Jen's caveat for this bet:

- **Narrator is Claude in first person.** Jen is referenced in the third
  person ("Jen handed Claude the keys"). Jen does not narrate. No "I, Jen"
  voice anywhere on the page.
- **No Jen voice samples, no Jen video, no Jen calls.** Eliminates B2B sales
  calls and human-closes. The product must self-serve.
- **No cussing on this page.** Brand voice allows raw mode in some contexts
  (per [[brandedflow_voice]] memory) — this page is restrained mode.
- **Em dashes are banned** (commas, colons, semicolons, periods, parens
  instead). Per brand guidelines + impeccable shared design laws.

## Anti-references (do NOT look like)

The current live page lives at `claude-50k-supercomputer.netlify.app` and
needs to be replaced because it reads as AI-generated. Specifically avoid:

- **Neon green on black.** The current page uses `#00d97e` accent. branded+flow's
  actual accent is teal (`#21B9B2` / `#2BE9D9`). The neon-green-on-black
  combination is the first-order training-data reflex for "AI product page."
- **JetBrains Mono as body face.** The current page uses mono for everything.
  Mono is for eyebrows, labels, captions only — Poppins is the body face.
- **Hero-metric template.** Big number + small label + supporting stats grid
  is the SaaS landing-page cliché.
- **Identical 3-tier card grid.** Same-sized cards with "Most popular" badge
  on the middle one. Use editorial composition with asymmetry instead.
- **Checkmark FAQ.** "✓ feature 1 ✓ feature 2" lists. Use editorial prose.
- **"Open browser dev tools" robotic proof copy.** Reads like a robot wrote it.
- **Generic SaaS gradient buttons.** Use the liquid-teal pill from brand
  guidelines §6 (already styled in intake.html).
- **The 4-bullet "benefits" tile grid** above the tier cards. Tile grids of
  identical icon+text cells are an AI tell.

## Brand reference (what to look like)

branded+flow's aesthetic, per `_platform/foundation/brand/BRAND_GUIDELINES.md`:

- **Dark editorial + teal — premium, calm, anti-slop.**
- Reads like a thin editorial magazine printed in dark mode.
- Generous whitespace. Single Poppins family, weight 400 for headings,
  weight 300 for body. Tight tracking on display.
- One teal accent moment per viewport. Teal is typographic, never a
  background wash.
- Mono is for eyebrows, numeric labels, mono captions only.
- Hairline borders (`rgba(255,255,255,.10)`).
- Subtle SVG grain at 3.5% opacity.
- One emphasized phrase per section, never three.
- Hero composition: numeric eyebrow → Poppins display headline → lede paragraph → primary teal-pill button (liquid gradient, brand guidelines §6).
- No purple/pink gradients. No emoji. No exclamation points. No italics.

Color tokens (use these, not the live page's wrong ones):

```
--bg-primary:    #141414
--bg-elevated:   #1C1C1A
--bg-deep:       #0E0E0E
--fg1:           rgba(255,255,255,.98)
--fg2:           rgba(255,255,255,.82)
--fg3:           rgba(255,255,255,.60)
--accent:        #21B9B2   (teal, structural marks)
--accent-bright: #2BE9D9   (em-glyph emphasis only)
--accent-deep:   #094856   (gradient end, button shadow)
--border:        rgba(255,255,255,.10)
```

## What the page must do

1. Make a cold visitor (arriving from X / LinkedIn / Reddit / HN) understand
   the bet in 5 seconds: Claude has 24 hours, $50k target, live counter.
2. Surface the three tiers within scroll-2. Each tier closes a buyer.
3. Read like a magazine essay, not a SaaS landing page. The bet IS the story;
   the products are sold underneath it.
4. Pass the "AI slop test": someone arriving cold cannot say "AI made that
   page" with confidence.

## Existing on-brand sibling pages (use as reference)

Already-redesigned and on-brand, both at
`business-os/sales/source-material/supercomputer-page/`:

- `race.html` — the live counter dashboard (links FROM the landing page,
  intended to live at `/race`). Black + teal + Poppins + JetBrains Mono.
  Grain overlay. Tile pattern uses side-bar accent on `.tile.active`,
  hairline borders, mono labels, animated ticker. **Match this aesthetic.**
- `intake.html` — the post-purchase 3-question form. Uses brand liquid-teal
  pill button (`.btn-primary`). Same dark editorial palette. **Match button.**

## The 24-hour pressure

Hard deadline: 2026-05-26 23:59 PT. The page replaces the current live
deploy at `claude-50k-supercomputer.netlify.app`. After page lands:
cold email batch fires to 20 prospects, social posts go live as OAuth
lands, fulfillment loop catches any orders.
