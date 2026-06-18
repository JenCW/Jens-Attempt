# branded+Flow — shared glossary

Words used across every room (business-os, client-delivery, hub, _platform). Words used in just one room live in that room's `CONTEXT.md`. See `docs/agents/domain.md` for the rules.

This file is a glossary, not a design doc. One sentence per word. Code details go in code or in directives.

## Language

**Deterministic** (branded+Flow usage):
Means the **workflow is repeatable** — same steps, same plumbing, same retries every time. Does NOT mean the LLM gives the same answer for the same input; per-client output is supposed to vary.
_Avoid_: "same answer every time," "predictable output," LLM-technical readings of the word.

**Self-anneal**:
The loop where a real failure → a fix → the directive that covers that area gets updated automatically, so the same failure doesn't happen again. The directive update lands directly, **no approval step needed**, because the point is the system gets smarter without Jen babysitting every fix. Brand-new directives or rule changes NOT tied to a real failure are different — those still need Jen's explicit yes.
_Avoid_: "pending-anneals," "proposal folder," "approval-required directive update."

## Product catalog (what branded and flow sells)

A **done-for-you menu of agentic AI systems**, sold one at a time or bundled — branded+Flow builds AND runs each one; clients don't log in and operate it ("not another app to learn"). **Reframed 2026-06-17** (supersedes the 2026-06-06 single-bundle "no standalone pillars" lock, the 2026-05-25 agent-per-function catalog, and the 2026-06-01 receptionist-only lock). The seven client systems: **Calls & inbox · Web & presence · Leads & CRM · Job comms · Reviews & return · Lead gen · Ongoing presence.** Jen leads with **lead gen + web/presence**. The agent entries below are glossary definitions of the capabilities/internal agents behind those systems — full product definition: CLAUDE.md § What branded+Flow is.

**AI phone receptionist** (branded and flow usage):
The **Calls & inbox** system — answers the buyer's inbound phone line, qualifies new prospects, books, takes detailed messages, surfaces to the owner. Sellable standalone or bundled (per the 2026-06-17 reframe).

**AI sales agent**:
Scrapes leads, qualifies, enriches, runs cold-email outreach and follow-up, updates the CRM, manages pipeline via the Chief of Staff Hub.

**AI marketing agent**:
Identifies market signals, builds the monthly content strategy and weekly calendar, picks topics and titles, runs competitor analysis and keyword strategy, posts content, manages comments.

**AI finance agent**:
Imports daily ledger and transaction data, builds reports, enters transactions, reports current status.

**AI comms agent**:
Triages inboxes, messages, and voicemails. Logs them. Produces the daily comms dashboard and action items.

**AI operations agent**:
Watches the platform — service health, daily ops monitoring, daily ops summary.

**Chief of Staff Hub**:
The synthesis surface. Pulls every agent's output into one daily snapshot with KPIs, sales analytics, and approval buttons for outgoing outputs that need the founder's yes before they send.

**ICP**:
Residential remodelers — small, owner-led firms (incl. kitchen & bath, design-build). Custom builders = possible later/secondary vertical. Showrooms, architects, suppliers, and industry groups (NARI/NAHB) are outreach/referral channels, not the ICP.

## Flagged ambiguities

- **"Deterministic"** was first read in its LLM-technical sense (low-temperature, schema-locked, identical output). Settled 2026-05-13: in branded+Flow, the word describes the **DOE workflow layer** (directive → skill → tool that does the work → verifier → self-anneal), not the LLM output. The LLM is the decision-maker; the same-every-time pieces are the directives, tools, and verifiers wrapped around it.

- **"Self-anneal"** had conflicting rules across `_platform/foundation/operating-contract.md` §8, `_platform/foundation/directives/02-compounding-layers.md`, `.claude/rules/03-approval-on-irreversible.md`, and `_platform/bf-signal/routes/bootstrap.js` — all four said directive edits needed Jen's approval, and bootstrap pointed to a `foundation/pending-anneals/` folder that never existed. Settled 2026-05-13: self-anneal directive updates land automatically as part of the fix loop. The four files were updated to match. Brand-new directives still need Jen's yes.

## Example dialogue

> **Engineer:** "You said the client-side Claude calls must be **deterministic** — I'll set temperature to 0 and lock the output to a JSON schema."
> **Jen:** "No. I mean the **flow** is repeatable. Read intake → enrich → score → draft → write to Airtable, every time. Claude's answer is supposed to be different per client — that's the whole point. What's the same is the steps."
