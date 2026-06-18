# Landing Pages + Public Dashboard — PI Vertical, Week-1 $10k Push

**Created:** 2026-05-25
**Purpose:** Two surfaces — (1) per-firm personalized landing where cold-email phone/URL points; (2) public live dashboard at `/race` that drives the viral layer.

---

## Surface 1 — Per-Firm Landing (`/firm/[slug]`)

One page per PI firm on the target list. URL = `brandedandflow.com/firm/[firm-slug]`.

### Hero (above fold)

**[FIRM_NAME], meet Sarah.**

Your AI intake specialist. Live since [INSTALL_DATE]. Currently at (PHONE_NUMBER).

[ Call Sarah → tel:PHONE_NUMBER ]   [ Watch the 60-sec demo ]

Smaller, beneath:
*Sarah qualifies PI callers in under 60 seconds, books consults to your calendar, and texts your phone when a real case walks through the door. She's been working for [FIRM_NAME] since this weekend.*

### What she does (3 cards)

**Two-ring pickup, every time.** Smith.ai averages 4–6 rings. PATLive 5–8. Sarah picks up by ring two — every call, 24/7, no missed.

**Qualifies by case type.** Auto-MVAs, slip-and-fall, premises, dog bites, dram-shop, product liability, med-mal, wrongful death. She gets the basics in 60 seconds (mechanism of injury, date of incident, prior counsel, current treatment). Borderline calls get a callback; non-PI calls get a polite redirect.

**Texts you the live ones.** When a serious case calls, you get a text within 10 seconds: name, phone, injury type, estimated case value range. Decide whether to call back from your truck or let her book the consult.

### 60-sec proof video (embedded, autoplay-muted)

Personalized video showing Sarah taking a sample MVA call for [FIRM_NAME] in [CITY]. ~60s, hosted on Mux/Cloudflare.

Caption: *Real system. Real number above. Call it.*

### How this works (4 bullets)

- **Today through Sunday:** Sarah lives on (PHONE_NUMBER), forwards nowhere unless you say so. Free to test.
- **Keep her past Sunday:** $3,500 covers her setup + first 30 days + case-management webhook (Clio, MyCase, Filevine, PracticePanther). Then $500/mo to keep her running.
- **First 10 firms to lock in:** Founder rate — $2,500 setup (saves $1,000 forever). Counter on this page shows how many spots remain.
- **Upgrade later:** Add a Practice Pack employee (overflow + stale-lead follow-up) at $1,200/mo when ready. Full Firm Stack (4 AI employees including marketing + ops) at $2,500/mo when you outgrow Practice Pack.

### Founder rate counter

**Founder spots remaining: [SPOTS_LEFT] of 10**

(Auto-updates from `/api/race/state` every 30 seconds.)

### One-click yes

[ Lock Sarah in — $3,500 (or $2,500 founder rate) → Stripe checkout ]

### "Just want to talk" (small link at bottom)

[ Book a 15-min call with Jen → Cal.com ]

### Footer

- Built by branded+flow May 24–25, 2026
- This page disappears Sunday May 31, 11:59 PM PT if [FIRM_NAME] hasn't locked Sarah in
- [ Why I built this without asking ] [ Privacy ] [ FAQ ]

### Why I built this without asking (linked from footer)

Most personal injury firms get pitched by intake-service vendors every week. The pitches are identical. The ROI claims are identical. None of them have actually built anything for you before the call.

I built this so the pitch could *be* the product. You're not deciding whether to trust me. You're deciding whether to keep something that already works on your firm's name.

If that feels presumptuous — it is. The alternative was another email asking for 15 minutes. You'd rather have the working version.

Don't want it? Hang up. The system unwinds Sunday and you'll never hear from me again.

— Jen

---

## Surface 2 — Public Live Dashboard (`/race`)

Single public page at `brandedandflow.com/race`. No auth. SEO-public. Real-time.

### Hero

**The AI Intake Race**

I'm selling AI intake employees to 100 California personal injury firms by Sunday May 31, 11:59 PM PT. Watch live.

[ Current dollars in: $XX,XXX of $10,000 target ] — progress bar fills as deals close

### Live ticker (auto-refresh every 30s)

| Metric | Now |
|---|---|
| Cold emails sent | XX of 100 |
| Demo calls received | XX |
| Live consults booked through demo lines | XX |
| Firms signed up (founder rate) | X of 10 |
| Firms signed up (full price) | X |
| Total revenue locked | $XX,XXX |

### Signed-up firm wall

Tiles, each showing:
- Firm name (with consent) or anonymized first letter + city
- Signup time ("3 hours ago")
- Tier (Founder / Full / Practice Pack)
- Sample demo audio clip (consented, no client info)

### Latest demo recording (anonymized, consented)

Embedded audio player auto-plays the most recent demo call Sarah handled (caller's name/firm info redacted, only the call shape audible).

### "Add my firm" CTA

Big button:

[ Add your firm to the race → ]

Goes to a self-serve flow: enter firm name + email + state bar # → land on a personalized `/firm/[their-slug]` page generated in real-time. They get Sarah live within 60 minutes.

### The thread

Embedded LinkedIn post (Jen's account) — the public thread updated every 12 hours with progress, calls, drama, signups. Anyone reading the dashboard sees the thread, anyone reading the thread sees the dashboard.

### Footer

- This experiment ends Sunday May 31, 11:59 PM PT
- Built by branded+flow in 6 days using its own AI agents
- This page itself is built and maintained by AI

---

## Technical implementation notes

### Per-firm landing (`/firm/[slug]`)

- **Stack:** Next.js page at `marketing-site/app/firm/[slug]/page.tsx` (static + per-request data)
- **Data source:** Airtable or local JSON per firm, fields: FIRM_NAME, FIRST_NAME, CITY, PHONE_NUMBER, INSTALL_DATE, DEMO_VIDEO_URL, STRIPE_CHECKOUT_URL_3500, STRIPE_CHECKOUT_URL_2500, CAL_COM_URL, SPOTS_REMAINING (shared)
- **SEO:** noindex per page (don't compete with firm's own SEO; this is private outreach)
- **Phone routing:** Twilio number per firm → Retell agent configured with firm name + PI intake prompt → call summary webhook fires → Airtable + SMS to Jen
- **Auto-expire:** page checks current date; after 5/31 redirects to `/race` with a banner "This firm's slot returned to the pool"

### Public dashboard (`/race`)

- **Stack:** Next.js page at `marketing-site/app/race/page.tsx` + `/app/api/race/state/route.ts` endpoint
- **State source:** Airtable base (master), filtered to PI campaign records. Fields counted: emails-sent, demos-called, signups-by-tier.
- **Refresh:** SWR or React Query polling /api/race/state every 30s
- **SEO:** indexable, OG image generated dynamically showing current totals (Vercel OG or Cloudflare Image)
- **Performance:** static fallback with last-known state in case Airtable is slow

### Founder spots counter

- Counter live on every `/firm/[slug]` page + `/race`
- Increments via webhook when Stripe charge succeeds for the founder-rate price ID
- After 10 sales, founder rate disappears, full $3,500 price shows

### LinkedIn / X thread mechanics

- Jen posts the seed thread Tuesday afternoon
- Auto-generated daily updates (12h cadence) drafted by Claude, sent to Jen for one-click approve-and-post via a hub-side LinkedIn helper
- Thread links back to `/race` dashboard
- Each post contains: progress numbers, 1 quote from a demo call (anonymized), 1 drama line (e.g., "5 founder spots left, 3 firms reading this right now per the analytics")

### "Add my firm" self-serve flow

- Form on /race → submits to Airtable + triggers MCP `dual-write-lead-to-airtable` + sales-agent-api `/inputs/prospect` → auto-generates Twilio number + Retell agent + Stripe link + personalized landing page
- Goal: <60 seconds from form submit to working demo line
- Throttle: max 20 self-serve signups per hour (so demo build queue doesn't melt)
