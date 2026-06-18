# Hub Daily Dashboard — Redesign Spec

**Date:** 2026-05-21
**Author:** Claude (Opus 4.7) with Jennifer Cortez-Walters
**Status:** Draft awaiting Jen's review
**Type:** Design spec (not an implementation plan — implementation plan comes next)

---

## What this is

A full redesign of `hub.brandedandflow.com` — Jen's operator dashboard — covering the landing page (Daily Dashboard), navigation, visual language, every tile on the dashboard, and the dedicated Clients page. This is the canvas + the frames. The actual data flowing into each tile is owned by the corresponding business-os agent (sales, marketing, finance, etc.); those agents are being built in parallel sessions and will plug their output into the slots designed here.

## What this is NOT

- An implementation plan. That comes next via the `writing-plans` skill.
- A rebuild of the department agents. Those are separate work.
- A change to who Jen approves what (every irreversible action still goes through her explicit yes per Rule 03).

---

## Goal — what "good" looks like

Jen opens `hub.brandedandflow.com` in the morning. In under 30 seconds she can see:

1. What needs her eyes today, across every department, in plain English
2. What her business looked like in the **last 24 / 48 / 72 hours** — system health, agent runs, money in, changes, completed work
3. What's scheduled to happen today across every channel — **posts, sends, calls (Retell AI receptionist), SMS, iMessages, Zoom meetings, cal.com bookings, emails**
4. The state of every client install
5. The state of her own websites + marketing pipeline

Every number on the dashboard is clickable and drills into the source. Every status has plain-English labels. Typography is calm and consistent. The dashboard looks expensive — thin Poppins headings (weight capped at 400), one restrained teal accent per viewport, generous whitespace. Nothing screams. Nothing is jargon-coded.

The dashboard is **read-and-act**, not read-only. Approve buttons, "nudge" buttons, "play voicemail" buttons live inline where each item surfaces.

---

## Architecture — shell + frames

### The shell

- **Left sidebar** (collapsible on mobile): brand mark + navigation tree. Sidebar groups stay roughly as today but tile names get plain-English labels.
- **Main canvas**: a single panel switched by sidebar selection.
- **Top bar**: page title + date stamp + (eventually) global search.

Landing page on `/` defaults to **Daily Dashboard**. URL hash routing (`#section`) stays as the navigation mechanism; deep links survive.

### Visual language — locked to brand

Canonical source: `_platform/foundation/brand/BRAND_GUIDELINES.md` + `_platform/foundation/brand/tokens.css`. The Hub imports the same tokens as the marketing site. If brand and Hub disagree, brand wins.

**Aesthetic direction:** dark editorial + teal. Premium, calm, anti-slop. Reads like a thin editorial magazine in dark mode. Generous whitespace, single-family Poppins set with thin tracking, one teal accent moment per viewport, hairline borders, subtle grain. Restraint is the differentiator.

**Color (from `tokens.css`):**

- Page surfaces: `--bg-primary` `#141414` (canvas), `--bg-elevated` `#1C1C1A` (tiles), `--bg-soft` `#242422` (hover), `--bg-deep` `#0E0E0E` (deepest bands)
- Text on dark: `--fg1` (white .98, primary), `--fg2` (.82, body), `--fg3` (.60, labels), `--fg4` (.40, dividers)
- Single accent — **teal**: `--accent` `#21B9B2`, `--accent-bright` `#2BE9D9` (emphasis), `--accent-light` `#80F2E8`, `--accent-deep` `#094856`. One teal moment per viewport. Teal is typographic — never wallpaper.
- Borders: hairline at `rgba(255,255,255,.10)` or `.18` (strong). Accent border `rgba(43,233,217,.4)`.
- **Banned:** navy, gold, cream, purple/pink gradients, drop shadows on buttons, italic emphasis. Per § 9 anti-AI-slop rules and § 13 retired tokens.

**Typography (from `tokens.css` + § 3):**

- Single sans family — **Poppins** — weights 300/400/500/600/700/800. No second face. Inter, Roboto, Georgia, Cormorant — all retired.
- Mono fallback for eyebrows + labels: Kenpixel → Courier New, tracking `.14em`, 11px.
- **Editorial-thin override:** every heading weight caps at 400. Color + tracking carry hierarchy, not weight. Body at weight 300.
- Type scale tokens to use: `--text-display`, `--text-h1`, `--text-h2`, `--text-h3`, `--text-h4`, `--text-pull`, `--text-body`, `--text-label`.
- Numeric eyebrows above headings, mono, teal, uppercase. Hairline rules between sections.

**Emphasis rules:**

- `em` = flat teal color `--accent-bright`, not italic.
- Two to four words max per accent phrase. One accent phrase per section.
- Gradient-clip text ONLY on the `+` glyph in `branded+flow` (`.t-plus`). Never on words.

**Spacing & layout (from § 4):**

- Section padding vertical: `clamp(120px, 14vw, 200px)`. Horizontal: `clamp(32px, 6vw, 80px)`.
- Content max widths: 1100px / 1320px / 720px.
- Hairline divider convention. Surface alternation between `--bg-primary` / `--bg-elevated` / `--bg-deep` for vertical rhythm.
- Asymmetric layouts where possible — editorial rhythm over grid regularity.

**Motion (from § 5):**

- Branded ease curves: `--ease-primary: cubic-bezier(0.16, 1, 0.3, 1)`, `--ease-brand: cubic-bezier(0.22, 1, 0.36, 1)`.
- Durations 0.9s–1.2s. Respect `prefers-reduced-motion`.
- Available animation classes (already in `globals.css`): `.txt-mask`, `.blur-in`, `.wrd-stagger`, `.reveal`, `.hero-enter`, `.hover-line`, `.pulse-dot`, `.cursor-glow`, `.scroll-progress`, `.grain`, `.rotate-slow`, `.kinetic`.
- **Kill** the existing `AnimatedWord` flip-words rotator on landing — feels start-up-y and violates "one teal accent moment per viewport" by adding cycling color.

**Buttons (from § 6):**

- Primary = liquid teal pill, mono uppercase label, `0.2em` tracking, glass highlight + teal halo. Always lifts on hover.
- Ghost = transparent pill, `rgba(255,255,255,.25)` border, teal glow on hover.
- Never solid-fill teal. Never drop shadows that aren't soft-layered. Always uppercase mono labels.

**Status colors (the small ADD-utility palette, sub-rosa to teal):**

- The brand has no built-in "warning/error/success" palette — teal is THE color. For status indicators on Hub (red overdue, amber caution, green good) use them sparingly, smaller than any teal moment on the page, never as background fills. Status colors NEVER decorate. They only mean.

### Frames (the tiles)

The Daily Dashboard landing shows tiles 1-5 + 7 + 8 below. Tile 6 (Clients) is sidebar-only and has its own dedicated page. Section 6 is the deepest tile and needs its own page treatment.

---

## Tile inventory — Daily Dashboard landing

### Tile 1 — Morning Brief (top of page, full width)

**Purpose:** What happened overnight + what's hot today.

**Contents:**

- Yesterday's BF-Signal recommendations + activity count
- Uncommitted + unpushed counts (per-repo if multiple, single if one)
- **Overnight runs**: success / error / total (cron jobs, agent loops, n8n workflows — each clearly labeled by name, not "overnight runs" as a black-box phrase)
- All in-flight sessions across agents: each one with its topic + status + the named goal
- Prior days' outstanding work that's now completed (rolling list, last 7 days)
- Last 48 hours change log: a simple table with columns **What** / **Status** / **What changed** / **When**

**Visual:** Large opening section. Plain English title at top. Tables not cards for the change log. Click any row → drills into the source.

### Tile 2 — Business Intelligence

**Purpose:** Where the business is heading.

**Contents:**

- Future market status (read from a market analysis source — exact source TBD by the agent that owns it)
- Future growth plans (Jen-owned doc, surfaced here)
- Projected annual revenue
- Projected quarterly revenue
- Offerings: Foundation price + Elevate price + projected monthly revenue for each tier

**Visual:** 2-column grid. Numbers big, labels plain.

### Tile 3 — Financials

**Purpose:** Today's cash position + what needs action.

**Contents:**

- Daily ledger balance
- Daily available ledger (un-pending)
- New credits to assign (pulled from bank feed, awaiting categorization)
- New deposits + their due dates (when funds clear / when receivables expected)

**Visual:** Top row = the two balance numbers. Below = a list of items needing action with a button on each ("Assign," "Mark received").

### Tile 4 — Marketing

**Purpose:** What's running, what needs Jen's eyes, what's planned.

**Contents:**

- Daily marketing trends + updates
- Friction / hot topics surfaced from the Marketing Signal app (the agent feeding this is being built in parallel)
- Monthly brand strategy calendar at top of tile (compact visual — month grid, days marked)
- Topics to pull from Marketing Signal app
- **Media to Create** subsection — table with columns **Type** / **Title** / **Status**, where Type ∈ {Video, Short, Blog, Social} and Status ∈ {pending, planned, approved, ready to post, posted}
- Content calendar (week or month view) prominent
- KPI section: click rates, statuses, analytics across all marketing channels (not "leads" — statuses + analytics, per Rule 06)

**Grace Lung's outreach process:** Jen has explicitly said she wants this followed. The implementation plan needs to source her process (Jen will provide the doc) and bake it into the Marketing tile's compose + outreach flow.

**Visual:** Long tile. Calendar top, Media to Create middle, KPIs bottom.

### Tile 5 — Sales + Outreach

**Purpose:** branded+Flow's own sales pipeline (Jen's leads, per Rule 06).

**Contents:**

- Pipeline stages: **Prospected → Enriched → Scored** with count per stage
- Outreach states: **Drafted → Approvals → Sent → Replied** with count per state
- Follow-up schedule: a column or block showing what's scheduled for **Week 1 / Week 2 / Week 3 / Week 4** of the post-intro cadence
- Analytics: outreach performance — open / reply / book rates

**Visual:** Kanban-style pipeline at top, follow-up cadence next, analytics bottom.

### Tile 7 — My Websites (Jen's own sites)

**Purpose:** Health + performance + SEO + competition for Jen's own marketing sites (brandedandflow.com, etc.).

**Contents:**

- Site thumbnails (small screenshot per site)
- Site health (uptime, last deploy, SSL, broken links count)
- KPIs / analytics: overnight + last 7 days + last 30 days (visits, conversions, bounce)
- Snapshot: leads / lead magnets / landing pages active counts
- SEO: current strategy summary, outcome metric, SERP rank for the top 5 target keywords
- Competitive analysis: 5 competitors named, with for each — what's new on their site this week, keywords they're ranking for, their current marketing status
- Market analysis: new AI / automation news of the week + a list of update statuses Jen needs to make on her own sites

**Visual:** Top row of thumbnails. Health strip. SEO + competition in two columns below.

### Tile 8 — Communications

**Purpose:** Every channel into Jen, triaged into a morning to-do.

**Channels covered:**

- Email (Outlook + Gmail)
- Voicemail (Retell AI receptionist call logs + transcripts)
- iMessage (macOS Messages.app feed)
- SMS (Twilio inbound)
- Zoom meetings (today's scheduled, upcoming)
- cal.com bookings (today's and upcoming)
- Reply drafts waiting on Jen

**Contents (the C-from-the-mockups treatment lives here):**

- Header: **"Good morning, Jen — here's what we'll tackle today"** (greeting auto-adjusts to "Here's what's left today" / "Here's tomorrow's setup" after thresholds — see open question #7)
- Ranked to-do list (4-6 items max) — agents pre-triage and pre-rank across ALL channels above
- Each to-do row: **what it is** (one sentence) + **source** (which channel, badge-labeled) + **est. time** + **single action button** (Play / Reply / Send / Join Zoom / Confirm booking / Dismiss)
- Below the to-do: a tab strip for raw streams — one tab per channel above
- Completed-today list at bottom

**Visual:** Most opinionated tile on the dashboard. The morning agenda is the focal point of the entire Daily Dashboard.

---

## Dedicated page — Clients

Not a tile. Sidebar entry only. Own URL: `#clients`.

**Page contents:**

**Top section — Build status per client:**

- Vertical list of current clients by name
- Click a name → expand a build-status panel based on an automated template with these stages in order:
  1. Onboarding
  2. Brand Build
  3. Website
  4. CRM (Contact Core)
  5. Field Flow
  6. Legacy Loop
- Each stage has a dropdown showing every step needed to complete it, with check states (done / in progress / blocked / not started)

**Middle section — Client website thumbnails:**

- Grid of thumbnails (Netlify-projects-page style) for every client website
- Each thumbnail shows status badge: live / staging / building / failed

**Bottom section — Per-client details (selected client):**

- Health (uptime, deploy status, SSL, errors last 7d)
- Lead magnets created for this client
- Landing pages created for this client
- SEO status for this client (current keywords, rank, strategy)

---

## Sidebar navigation — proposed restructure

Plain-language labels. Group by user mental model, not by agent identity.

```
TODAY
  → Daily Dashboard          (landing — tiles 1, 2, 3, 4, 5, 7, 8)
  → Outstanding Work          (cross-agent task list — keeps current "agent-daily-brief")

CLIENTS
  → Clients + Builds          (dedicated page — tile 6 above)

MY MARKETING
  → Pipeline + Outreach       (Sales + Outreach detail — drill from tile 5)
  → Marketing Studio          (Marketing detail — drill from tile 4)
  → My Websites               (drill from tile 7)
  → Proposals + Contracts     (existing)

MONEY
  → Overview                  (existing finance-overview)
  → Stripe                    (existing)
  → Invoices                  (existing)
  → AR / AP                   (existing)
  → Churn                     (existing)

COMMUNICATIONS
  → Inbox                     (existing)
  → Calls                     (existing)
  → SMS                       (existing)
  → iMessage                  (NEW)
  → Drafts                    (existing)

SYSTEM
  → Systems + Automation      (existing)
  → Business Intelligence     (drill from tile 2)
```

The current "Sales Agent / Marketing Agent" sidebar groups are agent-shaped. Jen thinks in jobs, not agents. New labels collapse the "Agent" word out of the sidebar.

---

## Interaction patterns (apply across every tile + page)

- **Every number is a link.** Click "3 drafts waiting" → land on the drafts list. Click "$8,500 overdue" → land on that invoice.
- **Every status row has an inline button.** No "go to X to do Y" — the Y button is right there.
- **Plain-English labels, no jargon.** Never "Overnight runs" without naming what runs. Never "Warning: 1 item" without naming the item.
- **Show the item, not a count, when N ≤ 3.** "3 sales emails to Coastal Builders" beats "3 ⚠".
- **Empty states are explicit.** "No new voicemails today" beats a blank box.
- **Loading states are skeletons** that match the final layout, not spinners.
- **Errors are quiet but visible**: a small inline message in red with a "retry" link, never a screen-blocking modal.

---

## Data sources — what exists, what's new

### Exists today

- `business-os/<dept>/writeback/status.json` — sales, marketing, finance, operations, administration
- BF-Signal `/sessions/open`, `/sessions/recent`, `/api/memory/nodes`, `/api/memory/decisions`
- Hub-api `/morning-brief` endpoint (data shape needs updating to match new Morning Brief tile)
- Sales agent API at `sales-agent-api-usdl.onrender.com`
- Marketing agent API at `marketing-agent-api.onrender.com`
- Stripe (via finance agent)
- Render API (system health)
- Netlify API (site deploy status, screenshots)

### Needs a new endpoint or feed

- **Marketing Signal app** — the source for friction / hot topics in the Marketing tile. Confirm name + API surface with Jen.
- **Brand strategy calendar** — exists as a doc somewhere; needs to become structured data the calendar widget can read.
- **Grace Lung's outreach process** — Jen will provide the source doc; we structure it as a flow definition.
- **Business Intelligence numbers** — growth plans, projections, target market data. Source TBD; some Jen-owned, some pulled from finance + marketing agents.
- **Bank feed for new credits** — needs an integration source (Plaid? manual upload? Stripe ACH?). Surface Jen-decision.
- **Competitive analysis feed** — the agent that watches 5 named competitors and scrapes their sites + ranks needs to be built or wired up.
- **SERP ranking source** — paid API (Ahrefs / SE Ranking / SerpAPI / similar). Surface Jen-decision.
- **iMessage feed** — macOS Messages.app is the source; needs an MCP or hub-api endpoint that reads it.
- **Zoom feed** — Zoom API for scheduled meetings today + upcoming. OAuth + webhook for in-meeting state. Surface Jen-decision on which Zoom account to wire.
- **cal.com feed** — cal.com API for bookings today + upcoming. Webhook for new bookings.
- **Retell voicemail transcripts** — Retell call logs API. Already partially wired in `_platform/mcps/build-retell-knowledge-package.js` for knowledge sync; needs a separate "recent calls + transcripts" feed for Tile 8.
- **Per-client SEO + lead-magnet + landing-page tracking** — schema doesn't exist yet; needs a per-client data model.

### Data tiles that can ship with mock data first

Any tile whose backend doesn't exist yet ships with a **clearly labeled "mock data — agent coming online"** state. UI is the same shape it'll be when real data lands. No blank tiles. No fake-real numbers.

---

## What's explicitly out of scope of this design

- **Building the new agent feeds.** Each agent (marketing-signal-feeder, competitor-watcher, bank-credit-puller, SERP-checker, iMessage-reader) is its own design + implementation cycle. This spec only specifies what the Hub expects from them.
- **Mobile-native app.** Hub is responsive on mobile via the existing MobileNav, but no native iOS/Android app.
- **Multi-tenant.** Hub is Jen-only. No client login. (Per `hub-os.md`.)
- **Re-skinning the marketing site (`brandedandflow.com`).** That's a separate workstream.
- **Re-skinning the standalone agent SPAs** (`bf-sales-agent.netlify.app`, marketing-agent UI). They keep their current look until / unless Jen says otherwise.

---

## Constraints

- **Single push to main = deploy** (per `hub-os.md`). Every push touching `hub/` needs Jen's explicit yes per Rule 03.
- **Read-only on most data.** Approve buttons + nudge buttons trigger writes that go through the existing agent APIs — same approval contract as today.
- **No new third-party dependencies without Jen approval.** The current stack is Vite + React + framer-motion + lucide-react + tanstack-query + date-fns. Any addition (charting lib, calendar lib, screenshot lib) gets surfaced first.
- **Visual language must hold across all 4 walls** — when sales / marketing / comms agents come online and we re-skin those SPAs later, they inherit the same typography, color, spacing.

---

## Open questions (need Jen's answer to lock the spec)

1. **Charting library** — Business Intelligence + financial projections need charts. Existing app has none. Recommend: `recharts` (small, React-native, free). Yes / No?
2. **Calendar widget** — the marketing calendar + content calendar need a month view. Recommend: build it custom (~50 lines, no dep) or use `react-calendar`. Lean custom. OK?
3. **Site screenshots** — for both client thumbnails AND Jen's own site thumbnails. Recommend Netlify's deploy screenshot API (free for Netlify-hosted sites) + Cloudinary or local cache for non-Netlify sites. OK?
4. **iMessage source** — Jen has explicitly said yes to iMessage as a channel. Confirm: is the goal to READ iMessages only, or also send replies from Hub?
5. **The "in-flight sessions" data in Morning Brief** — does that mean Claude Code sessions (i.e. what BF-Signal `/sessions/open` returns)? Or department agent runs? Or both, merged?
6. **Grace Lung's outreach process** — Jen will provide the doc. Confirm it's something we ingest verbatim and structure as a sequence, or it's a methodology we build the Marketing tile around philosophically.
7. **Single dashboard or per-day view?** When Jen opens the hub at 4pm, does the dashboard still say "Good morning, Jen"? Or does the greeting + agenda re-anchor to "Here's what's left today" after a threshold?
8. **Landing page length** — 7 tiles + the long Morning Brief is a long-scroll dashboard, not a single-screen view. OK to scroll? Or collapse tiles 2 (Business Intelligence) and 7 (My Websites) into sidebar-only and keep landing tighter?
9. **Two TBD markers in the spec** (market-status source for Business Intelligence, business-intel growth-plan source) are not placeholders — they're flagged as open data-source decisions in the "Needs a new endpoint" list above. They'll resolve when the agent that owns each feed is designed.
10. **"Cloud design system" / shadcn / radix-style primitives** — Jen mentioned using "the cloud design system" during review. Open: do we layer shadcn-ui or radix-primitives on top of the brand tokens for accessible primitives (modals, popovers, tabs, command palette)? Brand tokens still override visuals — shadcn would only be plumbing. Yes / No?

---

## What gets approved here

When Jen signs off on this spec:

- The tile inventory (1-8) is locked.
- The sidebar restructure is locked.
- The visual language (type / color / spacing / motion) is locked.
- The interaction patterns (clickability, plain English, inline buttons) are locked.
- The data source map (what exists, what's new, what ships with mock data) is locked.
- The 7 open questions get answered.

Then we move to the implementation plan via `writing-plans`. The plan will sequence the build (which tiles ship first, which depend on which agents, what's safe to deploy when), name the file structure, and define the test approach.

---

## Sign-off

- [x] Jen reviewed (2026-05-21 — signed off conditional on brand alignment, which was caught + patched in this revision before commit)
- [ ] Open questions 1-10 answered (can answer in parallel while writing-plans drafts the build sequence)
- [x] Ready for `writing-plans`

## Revision log

- **2026-05-21 v1** — Initial draft after dump-and-mirror session with Jen. Used wrong colors (navy + gold) and wrong typography (Georgia serif) because brand guidelines never read.
- **2026-05-21 v2** — Read `_platform/foundation/brand/BRAND_GUIDELINES.md` end to end. Replaced visual language section with the real dark-editorial-teal-Poppins direction from tokens.css. Updated goal #2 to "last 24/48/72 hours" and goal #3 to enumerate every channel (email / voicemail / iMessage / SMS / Zoom / cal.com / Retell). Added Zoom, cal.com, Retell to Tile 8 + the new-endpoints list. Added open question #10 about shadcn / cloud design system.
