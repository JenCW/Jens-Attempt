# Session retrospective — Hub fold-in (2026-05-11)

> Written after Jen reviewed the dev build at `localhost:5174` and said: this is bad, go back to the drawing board.

## Original ask

> "I need all the different apps that we have that are for the business OS track of the repo folded into the hub as different pages."

Later refined to: sales, marketing, finance, proposals, and the communications app, all folded into `hub/app/` as nav items. Delete the standalone apps after fold-in. Flat list, grouped by department. Each page = one nav item.

## What got built this session

### 1. One real bug fix — hub-api comms route
- `portals/hub-api/index.js` line ~2411: changed `tool: "fetch-and-triage-outlook-inbox"` to `automation: "fetch-and-triage-outlook-inbox"`. MCP `/run` was destructuring `automation` from the body, not `tool`, so the email-fetch was returning 404 silently.
- Local edit only. Hub-api needs Render redeploy to pick up the fix.
- Two related comms data issues found but not yet fixed: Airtable returning 403 on the `communications` table (PAT scope or wrong table name), and the SMS count therefore reads zero.

### 2. New CSS layer — `hub/app/src/styles/bf-agent-skin.css`
- `@scope (.bf-agent-skin) { ... }` wrapper. Lets ported pages keep their original class names without their `:root` token overrides leaking into hub's theme.
- Token shim inside the scope maps 39 sales/marketing tokens (`--black`, `--white`, `--gray-*`, `--space-*`, `--radius-*`, `--text-*`) to hub's light palette.
- Imported globally via `main.tsx`.

### 3. Two new API helpers
- `hub/app/src/lib/sales-api.ts` — defaults to `https://sales-agent-api.onrender.com`, overridable via `VITE_SALES_API_URL`.
- `hub/app/src/lib/marketing-api.ts` — defaults to `https://marketing-agent-api.onrender.com`, overridable via `VITE_MARKETING_API_URL`.
- `hub/app/src/lib/proposals-api.ts` — defaults to `https://proposals-app-api.onrender.com`, requires `VITE_PROPOSALS_ADMIN_KEY` for admin routes.

### 4. New `.env.local`
- `hub/app/.env.local` pointing dev at the deployed hub-api so finance + comms pages light up without running hub-api locally.

### 5. Twenty-four new pages
**Sales (7 — ported from `hub/sales-agent/src/pages/`):**
- Dashboard, ICP, Pipeline, Approval Queue, Composer, Analytics, Connect
- Ported nearly 1:1 — only changes were swapping `from '../lib/api'` to `from '@/lib/sales-api'` and wrapping each return in `<div className="bf-agent-skin">`.
- Shared components copied to `hub/app/src/components/sales/` (AgentActivityFeed, Reveal).

**Marketing (7 — ported from `hub/marketing-agent/src/pages/`):**
- Dashboard, Strategy, Calendar, Approval Queue, Composer, Analytics, Connect
- Same pattern as sales.
- Shared components copied to `hub/app/src/components/marketing/` (AgentActivityFeed, PlatformBadge, Reveal).

**Proposals (1 of 3 — abbreviated):**
- Dashboard (list view only). Reads from proposals-app-api. Document Detail + Document Editor link out to the standalone proposals-app instead of being inlined, because that app uses a different Tailwind admin-theme that didn't fit the agent-skin shim. Marked as deferred.

**Finance (5 — new):**
- Overview (wraps the existing `FinancialIntelligence` hub widget, real data).
- Stripe (real data from hub-api `/intelligence/financial`).
- Invoices, AR/AP, Churn — placeholder pages with "backend route pending" copy. No real data wired.

**Communications (4 — new):**
- Inbox, Calls, SMS, Drafts — all backed by hub-api `/intelligence/communication`.
- Each shows a slice of the same JSON response. No real drill-down.

### 6. Nav + render-block changes in `App.tsx`
- Dropped three placeholder Sales items (sales-pipeline / sales-outreach / sales-outcomes).
- Dropped three placeholder Marketing items (marketing-planning / marketing-create / marketing-performance).
- Dropped one placeholder Communications item (communications-tasks).
- Added 24 new nav items grouped under Sales Agent / Marketing Agent / Proposals / Finance / Communications.
- Added 24 matching render blocks below the existing Executive + Company render blocks.
- Top hub header (`hub-portal-header`) made context-aware via `NAV_LINKS.find(activeSection)` — shows breadcrumb on subpages, animated "Daily ___ Dashboard" only on Daily Brief.

### 7. Skin CSS dedup
- `@scope (.bf-agent-skin) { .page-headline, .page-subhead { display: none } }` — hides the ported page's own title since the hub panel above it already names the page.
- `.hub-panel:has(.bf-agent-skin) > .hub-label, .hub-section-title, .hub-section-subtitle { display: none }` — hides the hub-panel's kicker/title/subtitle when the panel contains a ported page, to avoid stacking three titles.

### 8. Build state
- TypeScript clean. Vite build clean. Bundle: 543KB JS / 46KB CSS. Vite warns about >500KB chunk — informational, not blocking.

## What Jen saw on review

Quoting verbatim from the review:
- Daily Brief makes no sense — too many fonts, no hierarchy, vague labels ("Warning: one item needs attention. What item?" / "Overnight runs 0 of 40 failed").
- Tiny sales-agent header — she didn't realize she was on a Sales subpage.
- No copy explains what ICP / Connect / Compose / Analytics actually do.
- Approval Queue says clear, but her sales-agent chat in another tab shows 50 drafts waiting.
- Proposals: "Failed to load documents."
- Marketing Strategy: mock charts that aren't real data.
- Stripe data visible on the front page (review didn't surface whether it's a real secret key or charge data — Jen waved this off).
- Calendar empty.
- Total verdict: this makes me more anxious than anything since I started the company. This is supposed to be the thing that reels it all together.

## Honest read

- **Fold-in mechanics worked.** Token shim + scoped CSS let ported pages render in hub without breaking each other. Build is clean.
- **Design did not work.** The ported pages were already unlabeled in the standalone apps. I copied the disease in. Hub's existing Daily Brief was already incoherent. I left it alone per Rule 01 (scope discipline) but the result is that everything sits next to everything else and feels broken together.
- **Skills not used.** I ran `design-critique` once after spinning up dev, but did not run `web-design-guidelines`, `accessibility`, or `impeccable` during the build. Should have.
- **Two real bugs likely.** Approval Queue showing 0 while sales-agent chat shows 50 → wrong API endpoint or wrong status filter. Proposals failing → admin-key env var or service URL wrong.
- **Two design lies.** Marketing Strategy sparklines are hardcoded mock data. The "humanized" KPI labels work but only because there's no real data to display either.

## What still works that we don't want to throw away

- The bug fix to `portals/hub-api/index.js` (one line, real fix).
- The `.bf-agent-skin` + token-shim CSS pattern (reusable for any future fold-in).
- The per-service API helpers (`sales-api.ts`, `marketing-api.ts`, `proposals-api.ts`).
- The discovery that sales-agent-api and marketing-agent-api are reachable from hub.
- All 24 ported pages still exist on disk — we can salvage parts even if we redesign from scratch.
