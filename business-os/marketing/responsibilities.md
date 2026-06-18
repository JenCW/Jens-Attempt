# Marketing Agent — Responsibilities

> Canonical list of what the Marketing agent owns. Every item here is both
> auto-scheduled AND manually triggerable from the Content Command Center.

## Primary engine: Content Lead Radar (daily)

The core of Marketing's job. Runs autonomously — Jen does not pick topics.

**Every day, 6am PT (Render cron `business-os-marketing-daily` → `run-daily.js`, or n8n hitting `/radar/scan` + `/radar/synthesize`):**

> **Go-live gate:** Until Jen calls `POST /autonomy/go-live` with `{ "confirm": "go-live" }`, the daily pulse runs but **does not enqueue real drafts** (intake paused). Use `POST /autonomy/prepare-go-live` once to archive stale pending items before launch.

1. Scan all signal sources (see below)
2. Dedupe + store raw signals
3. Claude picks the single best angle for the day based on:
   - Timeliness (what's trending right now)
   - Friction (what are custom home builders / homeowners struggling with)
   - Differentiator fit (branding + automation is the lens branded+Flow owns)
4. Draft the day's content pack:
   - Blog post (markdown, long-form)
   - LinkedIn post (optimized for LinkedIn voice + length)
   - Twitter/X post (thread if the angle warrants)
   - Instagram + Facebook drafts added **only when the angle has a natural
     visual hook** and Meta is connected
5. Push drafts to the approval queue (visible in Hub — Jen reviews there)
6. If no angle clears threshold → skip the day, log it, no post

**Signal sources (v1):**

- **Industry publications (RSS):** ProBuilder, Builder Online (NAHB),
  Custom Home magazine, Residential Design, Dwell
- **SoCal real estate (RSS):** LA Times real estate, OC Register real estate
- **Reddit API (daily top posts):** r/HomeBuilding, r/CustomHomes,
  r/Homeowners
- **Google News / SerpAPI:** "custom home builder California",
  "luxury home SoCal", "SoCal custom build"
- **LinkedIn flywheel MCP:** trending posts under #customhomes,
  #residentialconstruction, #homebuilder
- **Lead Radar permit stream:** new permits + land purchases (already wired)
- **Construction tech publications:** The B1M, ENR, Construction Executive
- **Branding / creative publications:** Contagious, Adweek

Competitor list: none named — broad sweep. Signal weighting favors friction
and ignored-by-others topics that branded+Flow's thesis (brand + automation)
uniquely addresses.

## Weekly responsibilities (recurring — Mondays, n8n cron)

1. Generate the week's content calendar (themes, topics, cadence) from signal
   patterns
2. Draft LinkedIn posts for the week per calendar
3. Run brand audit on prior week's posted content — flag voice or guideline
   drift against `foundation/brand/`
4. Pull prior-week analytics (engagement, impressions, saves, clicks) and
   summarize what worked
5. Recommend strategy adjustments based on analytics + `3-intel/marketing-intel/`
6. Brand consistency sweep on any client work shipped in the prior week

## Monthly responsibilities (first Monday, piggybacks on weekly)

7. Refresh landing page copy deck — or flag sections that need updating
8. Pull month-over-month content performance report

## Event-triggered responsibilities (agent watches for these)

9. Refresh a social platform connection when its OAuth token nears expiry
10. Draft ad-hoc post or email when a calendar gap is detected

## Secondary inputs (Jen-initiated, jump the queue)

These are optional accelerators when Jen has something to say in her own voice.
They flow through the same approval queue as signal-driven drafts.

- **Text brain-dump** (typed or dictated via Wispr Flow at the OS level) →
  Claude drafts
- **YouTube URL paste** → transcript extraction → Claude drafts

Both are manually triggerable from the Content Command Center. (No in-browser
voice recorder or Whisper pipeline — Jen already uses Wispr Flow for
voice-to-text globally, so it dictates straight into the text field.)

## Approval and publishing

- Every draft lands in the approval queue (no autopilot posting to Jen's
  accounts)
- Jen reviews drafts in the Hub approval queue when she is ready
- On approval, the draft publishes on optimal timing for that platform
- On rejection, the draft is archived with Jen's notes (fuel for future
  synthesis prompts)

## What Marketing does NOT own

- Sales outreach (owned by Sales agent)
- Legacy Loop client lifecycle emails — birthdays, maintenance, milestone
  notes (owned by a different agent, TBD; likely Operations)
- Client deliverable content — this is part of Client Delivery, not company
  Marketing
- Paid-ad creative or campaign management — separate scope

## Calls (MCP tools and executors)

- `linkedin-content-flywheel` (MCP) — signal source + drafting aid
- `send-email-notification` (MCP)
- `send-sms-notification` (MCP) — approval-ready alerts
- `marketing-agent-api` endpoints (see `hub/marketing-agent/`)
- n8n workflows: `daily-content-radar-scan`, `social-post-scheduler`,
  `scheduled-publish-linkedin`, `scheduled-publish-twitter`

## Writes To

- Airtable → Content Calendar table (planned posts)
- Airtable → Communications log (approval decisions, publish events)
- marketing-agent-api `data/` (draft queue, signals, radar log)
- Website `/blog` (via dynamic fetch — no Netlify deploy per post)

## Rules

- All copy follows `foundation/brand/` — no marketing jargon, never tell the
  reader what they're thinking, describe the landscape and let them recognize
  themselves
- All posts gated on Jen's approval — no autopilot posting to real accounts
- Subagents inherit orchestrator role — they think, return results, never
  execute directly
- No subagent has more access than this agent

## Open questions

- Analytics platform coverage — LinkedIn-only v1, or include Instagram / others
  from day one? (Still to answer; Jen did not confirm in the session the
  responsibility list was drafted.)
