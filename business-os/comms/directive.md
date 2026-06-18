# Directive — Comms (Receptionist)

**Zone:** `business-os/comms`
**Status:** active
**Owner:** Jennifer Cortez-Walters
**Inherits from:** `_platform/foundation/directives/00-ogevu.md`
**Purpose:** Run branded+Flow's AI phone receptionist (Marissa) as Jen's real front office on +19495065900. Jen is customer zero.
**Last updated:** 2026-06-11

---

## Scope

- IN: the AI phone receptionist only — inbound answering, outbound follow-up calls on consented leads, booking, call→Hub pipeline, and audits of that stack.
- OUT (explicitly, per Jen 2026-06-11): inbox/email triage, the comms communicator API. Do not build or route those here without a new decision from Jen.

## Governing decisions (locked by Jen 2026-06-11 — full record in `docs/superpowers/specs/2026-06-11-receptionist-go-live-design.md`)

1. +19495065900 is the official branded+Flow business line.
2. CIPA all-party consent disclosure lives inside the greeting, inbound AND outbound. It never comes out.
3. Go-live bar: answer + message + Hub; real booking on Jen's calendar; auto outbound follow-up on new consented leads.
4. Outbound fires automatically on a new lead, guarded by a business-hours window and a consented-sources-only rule. Scraped lists never dial.
5. Jen live-tests every scenario herself. Her calls are the only acceptance gate.

## Hard rules

- Voice config is LOCKED (11labs-Jenny, speed 1.05, volume 1.9, interrupt 0.95, delay 100ms, responsiveness 1.0). No change without Jen's explicit yes.
- Every Retell PATCH is followed by `POST /publish-agent`, then verified by an independent GET. Unpublished = not done.
- No pricing quotes on calls. Marissa books; Jen closes.
- Audit runs are read-only. Mutations to Retell/Twilio/n8n/Cal.com happen only inside an approved fix-spec with Jen's yes.

## Allowed tools

- Retell API (read: get-agent, list-phone-numbers, get-retell-llm, list-calls): audit + verification.
- Twilio API (read: IncomingPhoneNumbers): number binding checks.
- n8n API (read: workflows list): routing-workflow state.
- Cal.com API (read: me, event-types): booking wiring checks.
- MCP server + Hub API (read: health endpoints): pipeline reachability.
- File writes inside this workspace; status POST to `hub/outputs/company/comms/status.json` + live Hub per `hub/directives/hub-write.md`.
- Write tools against Retell/Twilio/n8n/Cal.com: ONLY when a fix-spec naming the exact mutation has Jen's yes.

## Success criteria

- Audit spec: a PASS/FAIL report in `outputs/` covering every line in the go-live spec's audit checklist, produced with zero live mutations, and presented to Jen.
- Go-live (later fix-specs): Jen's three live test calls pass — prospect call (hears CIPA line, gets booked on her real calendar), message call (lands in Hub with transcript), test lead (Marissa calls her back inside the window).

## Prohibited actions

- Do not send, charge, post, deploy, or place live calls to real people without Jen's explicit yes.
- Do not call tools not listed above.
- Do not write outside this workspace (except Hub status writes).
- Do not mark work done — only the validator may do that.
- Do not touch inbox/email or the comms API (out of scope).
