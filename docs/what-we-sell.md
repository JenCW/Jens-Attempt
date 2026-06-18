# What we sell

> Draft from the 2026-05-28 grill-me session. Captures what Jen said + what the
> code already shows. Buyer is locked (residential remodelers, set 2026-06-01);
> pricing still TBD. Note: `docs/PRODUCT.md` is a different doc (the
> supercomputer-bet landing page), not this.
>
> **Updated 2026-06-07:** the product is now the **5-pillar AI front office**, sold
> as one bundle from day one (decided 2026-06-06). The "one receptionist is the
> only current product" framing in the older sections below is **superseded** — the
> receptionist is now Pillar 1 of 5, always sold together. Canonical product truth
> = project `CLAUDE.md`. The land-and-expand *ladder* (more agents + Hub depth
> beyond the five) remains the later expansion.

## The one-liner

We sell **branded+Flow's 5-pillar AI front office for residential remodelers — a
done-for-you, 24/7 front office that stands in for a receptionist/assistant plus
a marketing agency, sold as one bundle on a managed retainer.**

The five pillars (always sold together — the receptionist is never standalone):
1. **AI Phone Receptionist** — answers every call, qualifies prospects, books, takes detailed messages, posts to the Hub.
2. **Daily Comms Triage** — email/voicemail/owned-lead texts into one prioritized daily list + calendar/reminders.
3. **Sales** — instant speed-to-lead + multi-touch nurture + auto CRM updates.
4. **Digital Presence & Legitimacy** *(presence only, not lead-gen)* — monthly strategy + 1 post/week on the top 4 platforms + GBP posts/review replies.
5. **The Hub** — one responsive, phone-accessible dashboard where the owner finally sees everything.

THE PITCH is all five pains, equal weight — missed calls · comms/admin chaos ·
leads going stale · weak digital presence · zero owner visibility. Never lead
with the receptionist alone. Full product from day one — no pilots, no
stripped-down entry offers.

It's not "a person you hire." Every workflow that sends, publishes, or charges
stops and waits for your yes — that approval is part of what they're buying.

## Later, not now: the land-and-expand ladder

**This is the *later* expansion path, not today's bundle.** The current product is
the 5-pillar front office above. This section is the climb *beyond* the five —
kept for direction only, never sold as the headline answer today.

The front office is the front door. Once a remodeler is in, the eventual climb is:

1. **Workflow** — the smallest sellable thing. One job, done. "Triage my
   inbox." "Chase my unpaid invoices." "Qualify my leads."
2. **Department agent** — a bundle of that department's workflows. The "sales
   agent" is all the sales workflows together.
3. **Business OS** — every agent, plus the Hub tying them together.

**The motion (later):** land with the 5-pillar front office → add more workflows →
fill out the agent → add the next department → eventually the whole OS. Land and
expand.

(Whether customers actually climb that ladder is unknown until we have a few —
that's fine. We don't decide it in our heads.)

## The human-in-the-loop is part of the product

Every workflow that sends, publishes, charges, or otherwise can't be undone
**stops and waits for a human yes.** That's not just our safety rule — it's what
the customer is buying: "it does the work, you approve what goes out."

The approval is **split**: the customer owns their calls (voice, messaging, who
gets contacted); we own the operational gates (list quality, deliverability, the
actual send). That split is deliberate — the gates we hold are the reason
there's a monthly relationship, which is where recurring income comes from.

## Later, not now: the catalog (what runs in each space)

**Reference only — the current product is the 5-pillar bundle above, not this full
catalog.** This is the land-and-expand inventory for direction. Each agent is a
bundle of smaller workflows.

| Agent | The workflows inside it |
|---|---|
| **Sales** | find prospects → enrich → qualify → build pipeline → draft + send outreach (gated) → create/update CRM |
| **Marketing** | scan signals → synthesize content → calendar/queue → publish (gated) |
| **Comms** | triage emails / messages / voicemails → derive a daily to-do list → manage it **across all departments** (the cross-department coordinator) |
| **Website + SEO** | update the site → watch competitors → run analytics → site health. **Brand work lives here** — logos, brand guidelines, brand strategy |
| **Finance** | flag overdue invoices → flag failed charges / churn → daily money summary. *(Bank-pull + reconcile-with-accounting-program is an idea, not built — see below)* |
| **AI receptionist** | answers phones → takes messages → books Zoom calls (Marissa, on Retell) |
| **AI chatbot** | a toggle inside Retell off the receptionist setup — not a separate build |
| **Hub = Chief of Staff** | every agent reports to it daily; one place to see the whole operation. **Ships free with every agent.** |

**Cut from the product:** Operations, Administration. (Those folders still exist
in `business-os/` as how *we* run our own company — they're just not sold.)

**Open:** which "department" the Website + SEO + brand agent lives in (marketing?
sales? its own thing?) — undecided, and it doesn't block anything.

## Later, not now: which workflows are worth selling alone

**Reference only — the current product is the 5-pillar bundle, sold together, not a
menu of standalone workflows.** This is land-and-expand research for direction;
under the bundle, none of these sell standalone today.

A workflow earns a standalone price when it passes three tests:
**felt pain** (the person notices it hurting) · **standalone value** (useful even
if they buy nothing else) · **clean edge** (easy to say where it starts and
stops). Plumbing fails the test — real work, but invisible and useless alone.

Sorted against what's **actually built in the code today**:

| Workflow | Sell alone? | Built? | Note |
|---|---|---|---|
| **Inbox triage** (sort urgent / draft / archive) | ✅✅ | built (admin room) | universal pain, instant value — **strongest lead candidate** |
| **Follow-up chaser** (overdue leads) | ✅ | built (sales daily pulse) | "nothing falls through the cracks" is real pain |
| **AI receptionist** | ✅✅ | built (Marissa, live) | fully standalone already |
| **Overdue-invoice flagging** (AR aging) | ✅ | built (finance room) | the safe, sellable slice of finance |
| **Failed-charge / churn alerts** | ✅ | built (finance room) | narrow, felt, clean |
| **Qualify / ICP-score leads** | ✅ | built (`qualify-lead-with-claude`) | "tell me which leads are worth it" |
| **Draft + send outreach** (gated) | ✅ | built | standalone if they bring their own list |
| **Draft inbox replies** (saved, not sent) | ✅ | built | pairs with triage |
| Find prospects (scrape) | maybe | built (Apify) | raw without qualify attached |
| Enrich prospects | ❌ | built | plumbing — invisible to buyer |
| CRM create/update | ❌ | built | support layer under sales |
| Pipeline snapshot/review | ❌ | built | supports, not standalone |
| Reply classify + route | ❌-ish | built | only matters once outreach exists |
| **Bank-pull + reconcile w/ accounting program** | ❌ for now | **NOT built** | the finance idea Jen doubted — riskiest to sell AND the most to build. Skip until a customer asks. |

## The two honest findings

1. **The strongest sell-alone workflows are the ones already built and least
   glamorous** — inbox triage, follow-up chasing, overdue-invoice flagging, the
   receptionist. Not the big "AI sales machine." (For the *later* expansion menu,
   these would lead. Today we lead with the 5-pillar bundle — all five pains, equal weight.)

2. **The finance reconciliation Jen doubted is the only major workflow not in
   the code.** Her gut was right twice — it's both the riskiest to sell and the
   most work to build. Strong case to skip it for now and sell the cash-flow /
   AR-AP slice instead (which *is* built).

## Locked & still open

**Locked:**
- **Buyer / ICP** (2026-06-01): residential remodelers (broad — includes kitchen &
  bath and design-build). Electricians = natural next vertical, same pain.
- **Product** (2026-06-06): the 5-pillar AI front office, sold as one bundle from
  day one (one-liner above). The catalog / ladder beyond the five is later
  land-and-expand, never the current product.

**Still open (Jen's calls, not blocking):**
- Pricing — undecided.
- Where the Website + SEO + brand agent "lives" (later, not now).
- Finance: cash-flow watcher vs full reconciler vs park it (later, not now).
