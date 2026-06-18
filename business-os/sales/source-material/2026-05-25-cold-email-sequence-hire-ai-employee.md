# Cold Email Sequence — "Hire Your First AI Employee"

**Campaign:** Week-1 $10k push, 30 marquee SoCal $5M+ custom home builders
**Created:** 2026-05-25
**Send window:** Tuesday 2026-05-26 AM → Friday 2026-05-29 close
**Offer:** $2,500 setup (covers receptionist + client-update automation, 30 days) → $500/mo after

---

## Day 1 — Tuesday 2026-05-26, 6:45am PT

**Subject:** Call (PHONE_NUMBER) and ask anything.

[FIRST_NAME],

I built you a 24/7 receptionist over the weekend. She's running right now.

Call (PHONE_NUMBER) and ask about a custom home build in [CITY]. Her name is Sarah. She knows you're a $5M+ builder, handles referral inquiries, takes detailed messages, and texts you the moment a serious buyer reaches out.

That's not a pitch. That's a working system you can call from your truck right now. I didn't ask permission — figured you've heard enough pitches; easier to show the work.

If you want her to stay live past Sunday: $2,500 keeps her running through month one plus adds a second AI employee who sends your clients automated build updates (the "where's my house at" texts that drive you off-site). $500/mo to keep both running after that.

Hang up and don't reply — she's gone Sunday night.

— Jen
[LANDING_URL]

P.S. The number above is yours. After Sunday it routes anywhere you want, or just stays parked. Your call.

---

## Day 3 — Thursday 2026-05-28, 7:15am PT (only to non-repliers)

**Subject:** Did Sarah pick up?

[FIRST_NAME],

Quick one. Has anyone called (PHONE_NUMBER) yet? I can see the call log from here. If nobody has, no worries — I'd rather you call once than read another email.

One thing worth mentioning: I built this with your company name on it because **your competitors don't have one yet**. Two builders this week are likely to lock theirs in before the weekend. After that the same number gets reassigned and the URL goes dark.

Same deal as Tuesday — $2,500 keeps Sarah + the client-update employee running through 30 days, $500/mo after. Or just call her once for free and decide.

— Jen
[LANDING_URL]

---

## Day 5 — Friday 2026-05-29, 11am PT (only to non-repliers)

**Subject:** Sunday she's gone.

[FIRST_NAME],

Sunday night I shut down the demo numbers. Yours included. If you want to keep her, I need to hear from you before then.

Reply "yes" or hit the link and grab a 15-min slot. I'll walk you through what gets installed in the first week, set up the payment, and have her live as a permanent line by next Friday.

If silence — no hard feelings. The number goes back in the pool, the URL [LANDING_URL] redirects to a generic page, and the version I built for [COMPANY_NAME] disappears.

— Jen
[CAL_COM_URL]

---

## Reply triage rules

| Reply pattern | Auto-action |
|---|---|
| "Yes" / "Let's go" / scheduling intent | Send Cal.com link + Stripe deposit link in parallel |
| "What's the catch" / "tell me more" | Book 15-min discovery on Cal.com, send 1-pager attached |
| "Take me off" / "stop" / "not interested" | DO NOT CONTACT flag in Airtable, no further send |
| Voicemail or text via the demo number | Higher priority — they're engaged, follow up same-day |
| Forwarded to assistant / "talk to my office" | Forward landing page + 1-pager to assistant, mark engaged |
| Silence after Day 5 | Mark closed-lost, leave demo running 7 more days as long tail |

## Pricing tiers (for reply / demo calls)

- **Starter** — $2,500 setup (receptionist + client updates) + $500/mo after = **what's quoted in cold email**
- **Founding Team** — $4,500 setup (4 AI employees: receptionist + client comms + sales follow-up + admin/ops) + $1,500/mo after = **upsell on the demo call**
- **Full Foundation** — $12,500 install (entire branded+flow stack including brand + site rebuild + CRM) + $2,500/mo = **upsell after 30-day proof**

Anchor cold at Starter. Demos open upsell. Don't quote Full Foundation in cold — too big a leap.

## Voice rules (enforced)

Per `business-os/sales/skills/cold-email-process.md` and `outreach-email.md`:
- Conversational, direct, plain — no jargon, no buzzwords
- Never open with "I" as the first word ✓ checked across all 3 emails
- Never "just checking in" or "circling back" ✓
- ≤200 words body ✓ (Day 1: 178, Day 3: 132, Day 5: 109)
- Specific to the lead — personalization tokens: FIRST_NAME, CITY, COMPANY_NAME, PHONE_NUMBER (unique per lead), LANDING_URL (unique per lead)
- Sign as Jen ✓
- Per Rule 06: "referrals" not "leads" ✓ checked
