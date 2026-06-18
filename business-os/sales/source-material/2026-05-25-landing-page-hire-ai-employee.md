# Landing Page — "Your AI Employee Is Live"

**URL slug:** `/employee/[builder-slug]` on brandedandflow.com
**Purpose:** Where the cold email's PHONE_NUMBER and LANDING_URL point. One page per builder, personalized.
**Created:** 2026-05-25 for week-1 $10k push

---

## Page structure (single scroll, mobile-first)

### Hero (above fold)

**[COMPANY_NAME], meet Sarah.**

Your AI receptionist. Live since [INSTALL_DATE]. Currently at (PHONE_NUMBER).

[ Call Sarah → tel:PHONE_NUMBER ]   [ Watch the 60-sec video ]

Below the buttons, smaller:
*Sarah handles referral inquiries, takes detailed messages, texts you the moment a serious buyer reaches out, and works 24/7. She's been listening for your calls since this weekend.*

---

### What she does (3 cards, scannable)

**Answers in two rings, every time.** No more voicemail at 7pm when a homeowner is excited about a referral. Sarah picks up, sounds like a real person, captures the conversation.

**Texts you the live ones.** Anyone calling about an actual build (not a vendor, not a wrong number) — Sarah filters and pings your phone with the name, project size, and timeline. The cold inquiries get a thoughtful reply she handles solo.

**Logs every word.** Every call is transcribed, timestamped, and searchable. You'll never wonder "did they actually say that" again.

---

### The 60-sec proof video (embedded, autoplay-muted)

Personalized clip showing Sarah taking a sample inbound call about a custom home build in [CITY]. Her voice, your company name, your service area. ~60 seconds.

Caption beneath: *This is the actual system. The phone number above is the actual line. Call it.*

---

### How this works (4 bullets, plain language)

- **Today:** Sarah lives on (PHONE_NUMBER). Calls forward nowhere unless you say so.
- **You decide by Sunday:** Keep her, or let the number go back in the pool. Free until then.
- **If you keep her:** $3,500 starts month one — covers Sarah + a second AI employee who sends your active clients automated build updates (the "where's my house" texts that pull you off-site). Then $500/mo for both.
- **If you grow:** Add a sales follow-up employee, an admin employee, an ops employee. Each adds $500/mo. Full team = $1,500/mo running cost.

---

### One-click yes

[ Lock Sarah in — $3,500 → Stripe checkout ]

Below: *Stripe charge happens now. Sarah keeps her number permanently. The second employee installs by Friday next week. Full agentic team upgrade available anytime.*

---

### "I just want to ask questions" (smaller link, end of page)

[ Book a 15-min call with Jen → Cal.com link ]

---

### Footer

Built by branded+flow over the weekend of May 24–25, 2026.

This page disappears Sunday May 31 at 11:59 PM PT unless you keep Sarah live.

[ How does the AI work? (FAQ link) ]   [ Privacy ]   [ Why I built this without asking ]

---

## "Why I built this without asking" FAQ page (linked from footer)

Honest answer: Most builders at your level get pitched twice a day by marketing agencies. The pitches look identical. The ROI promises look identical. None of them have actually built anything for you before the call.

I built this so the pitch could *be* the product. You're not deciding whether to trust me. You're deciding whether to keep something that already works.

If that feels presumptuous — it is. But the alternative was another email asking for 15 minutes of your time to "explore" something. I figured you'd rather have the working version.

If you don't want Sarah, hang up. The system unwinds Sunday and you'll never hear from me again.

— Jen

---

## Technical notes (for build, not for the page)

- **Tech stack:** Next.js page in `marketing-site/app/employee/[slug]/page.tsx`. Slug = builder kebab-case (`marrokal-design-remodel`, etc.).
- **Per-builder data source:** JSON file in `marketing-site/data/employee-pages/[slug].json` with all personalization tokens: COMPANY_NAME, FIRST_NAME, CITY, PHONE_NUMBER, INSTALL_DATE, video URL, Stripe checkout URL, Cal.com URL.
- **Video hosting:** Mux or Cloudflare Stream (free tier). One MP4 per builder, ~60s, 720p.
- **Phone number:** Twilio number per builder, forwarded to Retell agent configured with their company name.
- **Stripe checkout:** Pre-built Stripe payment links per builder, $3,500 one-time, redirects to thank-you page on success.
- **Analytics:** Plausible or PostHog event on page load, video play, call-now click, checkout click.
- **Auto-expire:** Page checks current date; after 5/31 redirects to brandedandflow.com root with a banner ("This builder's demo expired").
