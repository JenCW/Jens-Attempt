# Hub Daily Dashboard — Aesthetic Drop-In Spec

**Date:** 2026-05-21
**Author:** Claude (Opus 4.7) with Jennifer Cortez-Walters
**Status:** Draft — awaiting Jen's review
**Type:** Aesthetic + drop-in mapping (no data-wiring changes)

**Supersedes the visual section of:** `docs/superpowers/specs/2026-05-21-hub-daily-dashboard-redesign-design.md` (committed `2abd3c1`). That spec specified dark editorial directly from `_platform/foundation/brand/BRAND_GUIDELINES.md`. The 2026-05-21 lesson "Marketing-site brand doc does not apply verbatim to operator dashboard" reversed that — the Hub is Jen's ADHD-friendly operator tool, not a marketing surface, and needs a light operator variant. Information architecture from the prior spec stays. Visual language is replaced by this doc.

**Source of truth:** the prototype at `/tmp/hub-dash-c/bundle.html` (dense light cockpit, 2026-05-21). Tailwind config + App.tsx in that prototype are the canonical aesthetic reference.

---

## Goal

Take the existing hub at `hub/app/` — fully wired to `hub-api` endpoints + `_platform/mcps/` executors — and apply the new aesthetic by editing styles only. No new data fetches, no new endpoints, no removed components. Same react-query keys, same `/morning-brief`, `/intelligence/*`, `/tasks`, `/intake/*` routes.

---

## Aesthetic — locked

### Canvas + surfaces

- Page bg: `#FFFFFF` (white)
- Section bg under top metrics: `bg-slate-50/40` (very faint warm grey)
- Card bg: `#FFFFFF`
- Card border: `border-slate-200` (1px hairline)
- Card hover: `border-brand-teal/40` + box-shadow `0 4px 18px -12px rgba(33,185,178,0.25)` (subtle teal glow)
- Sidebar bg: `--bg-deep` (`#0E0E0E`) — dark navy/black against light canvas. Linear/Stripe/Mercury pattern.
- Sidebar text: `text-white/80` default, `text-white` active, `text-brand-teal-bright` on hover
- Sidebar borders: `border-white/10`

### Accent — teal (per brand)

- Primary teal: `#21B9B2` (`--accent`)
- Bright teal: `#2BE9D9` (`--accent-bright`) — used for the `+` glyph in `branded+Flow`, hover ink, eyebrow text in flywheel
- Hover teal: `#1CA19E` (`--accent-hover`)
- One teal moment per viewport rule **relaxed** for operator surface — teal can repeat as the linkable-affordance signal (every clickable thing has teal-on-hover), but never as background wallpaper
- Pill action buttons: `bg-brand-teal hover:bg-brand-teal-hover text-white` + uppercase mono caps + `tracking-pill` (0.18em)

### Severity scale

| State | Dot | Pill text | Pill border |
|-------|-----|-----------|-------------|
| OK / good / done | `bg-emerald-500` | `text-emerald-700` | `border-emerald-300` |
| Warn / watch / waiting | `bg-amber-500` | `text-amber-800` | `border-amber-300` |
| Error / urgent / act now | `bg-rose-500` | `text-rose-700` | `border-rose-300` |
| Neutral / scheduled | `bg-slate-400` | `text-slate-700` | `border-slate-300` |
| Brand / qualified / draft-ready | `bg-brand-teal` | `text-brand-teal` | `border-brand-teal` |

All pills: small (`px-2 py-0.5`), mono font caps, `text-[10px] tracking-mono font-semibold`, white background, colored border + ink. **No tinted pastel fill backgrounds inside cards.**

### Typography — "like the branded+Flow logo"

The brand mark in the sidebar reads:
```
branded+Flow         ← Poppins, weight 500, tracking-tight, white
DAILY HUB            ← JetBrains Mono, weight 400, tracking-eyebrow (0.32em), text-white/40
```
Every text element on the dashboard follows this two-mode pattern.

**Sans (body + headings) — Poppins:**

| Role | Size | Weight | Tracking | Color |
|------|------|--------|----------|-------|
| Page title (topbar h1) | `text-2xl` | 500 (medium) | `tracking-tight` | `text-slate-900` |
| Section title (card heading h3) | `text-base` | 500 (medium) | `tracking-tight` | `text-slate-900` |
| Sub-heading inside cards | `text-sm` | 600 (semibold) | `tracking-tight` | `text-slate-900` |
| Body | `text-sm` | 400–500 | normal | `text-slate-700` to `text-slate-800` |
| Subtle hint | `text-xs` | 500 | normal | `text-slate-700` |
| Stat number | `text-2xl`–`text-4xl` | 600 (semibold) | `tracking-tight` `tabular-nums` | `text-slate-900` or severity ink |
| Link inline | inherits | inherits | inherits | inherits + `hover:text-brand-teal hover:underline underline-offset-2 decoration-brand-teal/60` |

**Mono (eyebrows + labels + timestamps + SHAs + caps tags) — JetBrains Mono:**

| Role | Size | Weight | Tracking | Color |
|------|------|--------|----------|-------|
| Eyebrow above card title | `text-[10px]` | 500 | `tracking-eyebrow` (0.32em) | `text-brand-teal` (in flywheel section), `text-slate-500` (default) |
| Table column header | `text-[10px]` | 600 (semibold) | `tracking-eyebrow` UPPERCASE | `text-slate-500` |
| Timestamp / age / SHA | `text-[10px]`–`text-[11px]` | 500 | `tabular-nums` | `text-slate-500` |
| Status pill text | `text-[10px]` | 600 (semibold) | `tracking-mono` (0.14em) UPPERCASE | per-severity |
| Action button label | `text-[11px]` | 500 | `tracking-pill` (0.18em) UPPERCASE | white on teal |

**Editorial-thin override from `brand/tokens.css` (weight cap 400) does NOT apply here.** Operator dashboard uses real weight contrast — 500–600 for headings + stats, 400 for body, font-light is BANNED. Per the 2026-05-21 lesson: stat-number / label / body weight contrast drives at-a-glance scanning.

### Layout

- Sidebar width: `w-60` (240px)
- Topbar padding: `px-8 py-4`, border-bottom `border-slate-200`
- Metric ribbon: directly below topbar, `px-8 py-3`, `bg-slate-50/40`, `border-t border-slate-100`, 4 inline metric cells (`grid grid-cols-4 gap-4`)
- Main padding: `px-6 py-6`, vertical section gap `space-y-6` (NOT space-y-12)
- Card padding: `p-6` (or `p-5` for compact cards) — uniform across every card
- Card heading internal padding: `px-5 pt-4 pb-3 border-b border-slate-100`
- Card body padding: `px-5 py-3`
- Section gap inside cards: `space-y-4`

### Linkability — every datapoint links

- Every commit SHA → `https://github.com/JenCW/brandedflow-v2/commit/<sha>`
- Every branch name → `…/tree/<branch>`
- Every client name → `#client/<slug>` (becomes Contact Core deep link later)
- Every calendar event → Google Calendar event link
- Every email row → Gmail thread link
- Every voicemail → audio player link / Retell dashboard
- Every flywheel stage → `client-delivery/factory/<module>/` on GitHub
- Source pill on every card header: `<ExternalLink/> mono-caps source-label` with dotted underline, hover teal
- Hover treatment: text color shifts teal + underline appears (`hover:underline underline-offset-2 decoration-brand-teal/60`)
- Row hover (tables, lists): `hover:bg-brand-teal/[0.04]` very subtle teal wash

### Card hover state (universal)

```
hover:border-brand-teal/40
hover:shadow-[0_4px_18px_-12px_rgba(33,185,178,0.25)]
transition-all duration-150
```

### Anti-patterns (banned in operator surface)

- Pastel tinted card backgrounds (`bg-sky-50`, `bg-indigo-50`, etc.) — **kept only for severity pill borders, never card body**
- `font-light` weight 300 — replace with `font-normal` (400) minimum
- Inter font — Hub already loads Poppins; never substitute
- Italic emphasis (per brand)
- Drop shadows on buttons (per brand)
- Spread-out grey low-contrast text — Jen called it out 2026-05-21: "stop spreading things out and making them grey"
- Status-page tile shells (per "static status-page is not a dashboard" lesson)

---

## Drop-in mapping — which files get what

### 1. `hub/app/src/index.css` — design tokens

Add a `:root` block at the top (after the existing imports) that introduces light-canvas working tokens that override the dark ones for operator-mode pages:

```css
:root {
  /* Operator-mode (light) — applies on .operator-mode parent */
  --op-bg: #ffffff;
  --op-bg-tint: rgba(248, 250, 252, 0.4);  /* slate-50/40 */
  --op-card: #ffffff;
  --op-border: #e2e8f0;                     /* slate-200 */
  --op-border-strong: #cbd5e1;              /* slate-300 */
  --op-ink: #0f172a;                        /* slate-900 */
  --op-ink-soft: #334155;                   /* slate-700 */
  --op-ink-muted: #64748b;                  /* slate-500 */

  /* Teal accents reuse v3 tokens — no new colors */
  --op-accent: var(--accent);
  --op-accent-bright: var(--accent-bright);
  --op-accent-hover: var(--accent-hover);

  /* Severity */
  --sev-ok: #10b981;     /* emerald-500 */
  --sev-warn: #f59e0b;   /* amber-500 */
  --sev-error: #f43f5e;  /* rose-500 */

  /* Hover glow */
  --op-card-hover-shadow: 0 4px 18px -12px rgba(33, 185, 178, 0.25);
}

.operator-mode {
  background: var(--op-bg);
  color: var(--op-ink);
  font-family: var(--font-poppins);
}
```

Apply class `operator-mode` to the root container in `App.tsx` (around `<div>` wrapper for the main panel) so the dark-glass theme on other pages is unaffected.

### 2. `hub/app/tailwind.config.js` (or wherever the existing config lives)

Extend with brand tokens used by every component:

```js
theme: {
  extend: {
    fontFamily: {
      sans: ["Poppins", "ui-sans-serif", "system-ui", "sans-serif"],
      mono: ["JetBrains Mono", "Courier New", "ui-monospace", "monospace"],
    },
    letterSpacing: {
      mono: "0.14em",
      pill: "0.18em",
      eyebrow: "0.32em",
    },
    colors: {
      brand: {
        deep: "#0E0E0E",
        teal: "#21B9B2",
        "teal-hover": "#1CA19E",
        "teal-bright": "#2BE9D9",
        "teal-light": "#80F2E8",
      },
    },
  },
}
```

Add JetBrains Mono load to `index.html` head (Poppins is already loaded):

```html
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
```

### 3. `hub/app/src/App.tsx` — sidebar restyle

Keep the existing `NAV_LINKS` structure and all routing logic. Restyle the sidebar shell to match the prototype:

- Brand mark block: `branded+Flow` (Poppins 500, tracking-tight) + `Daily Hub` mono eyebrow underneath
- Section eyebrows (mono, `tracking-eyebrow`, `text-white/40`): `Executive` / `Agents` / `Clients` / `Communications` / `Finance` / `Company`
- Active item: `bg-white/[0.06] text-white font-medium border-l-2 border-brand-teal-bright`
- Default item: `text-white/80 hover:bg-white/[0.06] hover:text-brand-teal-bright`
- Bottom: account block (Jen avatar) with teal-tinted circle
- No changes to `useState("morning-brief")`, hash routing, or section switching

Existing `AnimatedWord` component in the topbar tagline can either stay (with its gold flip) or get retired in favor of a plain `Daily Dashboard` title. Recommend: replace `AnimatedWord` with a static title for operator clarity (motion belongs on the marketing site, not the operator surface). Decision pending Jen.

### 4. `hub/app/src/components/MorningBrief.tsx` — full restyle, same data

Keep the existing react-query hooks (`fetchApi("/morning-brief")`, `fetchApi("/intelligence/market-landscape")`). The component receives the same `MorningBriefResponse` shape. Restyle only the JSX:

**Top metric ribbon** (4 cells, drawn from the existing `MorningBriefData`):

| Cell | Value source | Hint |
|------|-------------|------|
| Items needing attention | `data.needsAttention.length` | first item summary |
| Overnight runs | `data.overnightRuns.success / data.overnightRuns.total` | failed count if > 0 |
| Tasks pending | `data.pendingTasks` | `data.overdueTasks` overdue |
| Systems live | `data.systemsLive / data.systemsTotal` | website + competitive status from `landscape` |

Replace `SEVERITY_STYLES` const object with the severity scale in the table above (white card + colored border + colored ink, no tinted backgrounds).

Replace the existing tile-shell layout with the cockpit row structure:

- Row A — Top metric ribbon (covered above)
- Row B — Comm feed (left, span 2) + Action pipeline (right, span 1) — data from existing `/intelligence/communication` endpoint (already wired in `CommunicationIntelligence.tsx`, reusable)
- Row C — Triaged emails (left) + Receptionist log (right) — data from `_platform/mcps/fetch-and-triage-outlook-inbox.js` + `_platform/mcps/receptionist-activity-digest.js`; if the hub-api doesn't expose these yet, add `/comms/triaged-emails` + `/comms/receptionist-log` endpoints in `hub/hub-api/index.js` as the only new wiring
- Row D — Calendar week grid (left, span 2) + Follow-up engine (right) — calendar from `/intelligence/communication.calendar` (already in response); follow-ups computed from existing tasks endpoint
- Row E — Flywheel · 4 modules (Brand Build → Contact Core → Field Flow → Legacy Loop), data sources: `_platform/mcps/list-client-deliverables.js` + per-client folders under `client-delivery/factory/<module>/`. If a fetch endpoint doesn't exist, add `/flywheel/state` in hub-api
- Row F — Legacy Loop · this week (Nurture pipeline table), data from `client-delivery/factory/legacy-loop/` schedule files. New endpoint `/legacy-loop/this-week` in hub-api if needed

### 5. `hub/app/src/components/CommunicationIntelligence.tsx` — restyle, same data

Use the same card pattern + table style as prototype's `CommFeedCard`. Same data hooks.

### 6. `hub/app/src/components/AdministrationDepartment.tsx` — restyle, same data

Becomes the visual source for the Receptionist Log card pattern. Same data hooks.

### 7. `hub/app/src/components/{TaskList, FinancialIntelligence, MarketingAgent, SalesOutreach, AgentCommandCenter, BusinessIntelligence, SystemsStatus, ClientUpdates}.tsx` — touch only if Jen approves

Out of scope for this drop-in. They live on their own nav tabs. If Jen wants them harmonized later, apply the same card + typography pattern; no data changes.

### 8. `hub/app/src/components/DiscoveryQuestionnaire.tsx` — unchanged

Wired component, on its own page. Aesthetic harmonization optional later.

---

## What NOT to touch

- Any `fetchApi(...)` call or react-query `queryKey`
- Any route in `hub/hub-api/index.js` (additions only if a new row needs data not already exposed — listed above)
- Any executor in `_platform/mcps/`
- Any business-os agent
- `useState("morning-brief")` default in App.tsx
- Hash-routing logic
- Auth / approval flows (Rule 03 still applies — Jen approves all irreversible)

---

## New endpoints needed (only if missing — verify before adding)

- `GET /comms/triaged-emails` — Outlook triaged inbox digest (3-account aggregate)
- `GET /comms/receptionist-log` — Retell call log last 48h
- `GET /flywheel/state` — count of active clients per module + one attention item per module
- `GET /legacy-loop/this-week` — scheduled nurture touches this calendar week

Each delegates to its existing `_platform/mcps/*.js` executor — wrap, don't duplicate logic.

---

## Acceptance — when this drop-in is done

1. `hub.brandedandflow.com/#morning-brief` renders the prototype layout with **real data** from existing endpoints
2. No `useState`, no synthetic fixtures, no `/tmp/hub-dash-c/` artifacts in the codebase
3. Every datapoint on screen has a working link (commit SHA → GitHub, event → Google Cal, client name → contact page, etc.)
4. Sidebar shows Daily Dashboard + Agents + Clients + branded+Flow modules sections (existing nav re-grouped to match this taxonomy)
5. Typography matches the brand-mark treatment — Poppins everywhere, JetBrains Mono for eyebrows + caps labels, no font-light, no Inter
6. Visual diff against prototype `/tmp/hub-dash-c/bundle.html` shows the same card patterns + spacing + hover treatment
7. All existing components (MorningBrief + siblings) load without errors, react-query keys unchanged
8. Zero regression on Sales / Marketing / Finance / Comms / Proposals pages (they are out of scope and keep their existing theme unless Jen explicitly opts them in)

---

## Open questions for Jen

1. Replace `AnimatedWord` gold-flip in the topbar with a static "Daily Dashboard" title? (Recommend yes — motion belongs on marketing surface.)
2. The existing spec (`2026-05-21-hub-daily-dashboard-redesign-design.md`, committed `2abd3c1`) is "Draft awaiting Jen's review" but locked into dark editorial. Should this drop-in spec **replace** that one's visual section, or coexist as the operator-variant addendum? Recommend: this doc supersedes the visual section, prior spec keeps the information architecture.
3. Which client/folder slugs are the real ones to link to from the flywheel + Legacy Loop rows? (`client-delivery/factory/legacy-loop/` may have per-client schedule subfolders not yet populated.)
4. New hub-api endpoints (4 listed above) — green-light to add, or hold until each row is actually wired?
