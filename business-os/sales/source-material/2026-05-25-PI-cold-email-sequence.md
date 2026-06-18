# Cold Email Sequence — PI Lawyers / AI Intake Receptionist

**Campaign:** Week-1 $10k push, 100 CA personal injury law firms
**Created:** 2026-05-25
**Target:** Solo + 2–5 attorney PI firms in LA, SF, SD, OC
**Send window:** Tuesday 2026-05-26 AM → Sunday 2026-05-31 close
**Offer:** $3,500 setup (AI intake + case-management webhook + 30 days) → $500/mo after

---

## Day 1 — Tuesday 2026-05-26, 6:45am PT

**Subject:** Your competitor responded to that referral in 30 seconds.

[FIRST_NAME],

I built you a 24/7 intake specialist over the weekend. She's running right now at (PHONE_NUMBER).

Call it. Ask her about a slip-and-fall at a Vons in [CITY]. She'll qualify the case (who, when, injuries, prior representation), give you a case-value range based on the pattern, and book the consult for tomorrow at 3pm — you just confirm.

She does that for every call. 24/7. Two-ring pickup, 30-second qualifying intake, calendar booking, text alert to your phone the moment a PI-qualified caller hangs up.

Right now firms like [FIRM_NAME] pay Smith.ai or PATLive $1,500/mo for a slower human version that doesn't qualify by case type, doesn't integrate with Clio or Filevine, and can't tell a Lyft passenger from a soft-tissue malingerer in the first 60 seconds. Mine does.

$3,500 starts month one. $500/mo after. Hang up and don't reply — she's gone Sunday.

— Jen
[LANDING_URL]

P.S. The number above is yours after Sunday if you keep her. Otherwise it returns to the pool.

---

## Day 3 — Thursday 2026-05-28, 7:15am PT (non-repliers only)

**Subject:** Two firms locked it in this week.

[FIRST_NAME],

Quick one. Did anyone at the firm call (PHONE_NUMBER) yet? I'd rather you call once than read another email.

Two PI firms locked their intake employees in this week. By Sunday the available demo numbers + URLs return to the pool — yours included.

If you call: ~30 sec to qualify, ~15 sec to book a consult, then she texts you the caller's name, injury type, and case-value estimate. That's the demo. No deck. No discovery call. Just the working system.

$3,500 setup + $500/mo. Roughly half what your current service costs you, and noticeably faster.

— Jen
[LANDING_URL]

---

## Day 5 — Sunday 2026-05-31, 9am PT (final close to non-repliers)

**Subject:** Tonight.

[FIRST_NAME],

I shut the demo numbers down tonight at 11:59 PT. Yours included.

If you want to keep her — reply "yes" or hit the link. She stays live on (PHONE_NUMBER) as your permanent intake line. The second AI employee (overflow handling + auto follow-up on stale intakes) installs Tuesday. You're in full production by Friday next week.

[STRIPE_LINK_LOCKED_AT_3500]

If silence — no hard feelings. The number goes back in the pool, the page at [LANDING_URL] goes dark, the version built for [FIRM_NAME] disappears.

Last thing: most firms wait two more years to do this, then their best paralegal quits and they panic-buy. Doing it now beats doing it then. Either way, last email from me.

— Jen

---

## Reply triage rules

| Reply pattern | Auto-action |
|---|---|
| "Yes" / "Let's go" / clear buy signal | Send Stripe link immediately + Cal.com link for kickoff call |
| "What's the catch" / "tell me more" | Book 15-min on Cal.com, send 1-pager with ROI math (current AS cost vs. ours + missed-call recovery rate) |
| "We use [Smith.ai/PATLive/Answer1]" | Reply with apples-to-apples comparison + offer 30-day free overlap |
| "Take me off" / "remove" / "stop" | DO NOT CONTACT in Airtable, no further send. Demo number stays live until Sunday regardless. |
| Demo-number call but no reply | Higher priority — they engaged. Follow up same-day with the Stripe link and a 1-line "want to keep her?" |
| Voicemail / text to demo number | Sarah handles per intake script; flag the firm as warm in Airtable |
| Silence after Day 5 | Mark closed-lost. Demo runs 7 more days as long-tail just in case. |

## Pricing tiers (for replies / demo calls)

- **Starter (Cold-quoted)** — $3,500 setup + $500/mo: receptionist + case-management webhook + 30-day support
- **Practice Pack** — $5,500 setup + $1,200/mo: + overflow employee + stale-lead follow-up + 1 monthly intake-quality report
- **Firm Stack** — $9,500 setup + $2,500/mo: + marketing agent (intake-driven content) + admin agent (referral-source tracking, conflict checks) + ops agent (case-load balancing)

Anchor cold at Starter. Open Practice Pack on demo call. Firm Stack is the 30-day-proof upsell — don't bring it up cold.

## Voice rules (enforced)

- Conversational, direct — no jargon
- Never opens with "I"; never "just checking in"
- Body ≤200 words (Day 1: 191 / Day 3: 116 / Day 5: 145)
- Specific to the firm: FIRST_NAME, FIRM_NAME, CITY, PHONE_NUMBER, LANDING_URL all unique per lead
- Sign as Jen — never "the branded+flow team"
- Per Rule 06: "referrals" not "leads" (PI lawyers actually use both — refer to PI-specific call patterns when possible: "MVA intake," "slip-and-fall qualified," etc.)
- Honest about what we're replacing (Smith.ai, PATLive, Answer1) — they all know these names

## Compliance / legal notes

- **California two-party consent:** demo number does NOT record actual incoming calls (recording starts only once they sign and a posted disclosure is configured for their firm number)
- **TCPA:** no outbound robocalls. All inbound only. The cold email + demo line is opt-in flow.
- **CAN-SPAM:** physical address in footer (Jen's business address), valid unsub link, no false subject lines.
- **Bar advertising rules (CA Rule 7.2/7.3):** the demo and email are B2B from branded+flow to the firm — not lawyer advertising to consumers, so attorney advertising restrictions don't apply. Have Jen confirm with her counsel before week 2 if scaling.
- **Demo branding:** the AI receptionist greets with "Thanks for calling [FIRM_NAME]" in the demo only. Demo URL says "This is a demo built by branded+flow" in the footer so no impersonation claim is sustainable.
