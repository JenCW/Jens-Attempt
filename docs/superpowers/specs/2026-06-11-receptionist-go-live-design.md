# receptionist go-live — design

Date: 2026-06-11
Owner: Jen (acceptance) · comms workspace (execution, once stood up)
Status: approved in session, pending Jen's review of this written spec

## The goal

Marissa runs branded+Flow's real front office. Jen is customer zero. +19495065900 stops being "the demo line" and becomes the official business number. The system is not "working" until Jen has personally tested every scenario live and passed it.

## Decision record (locked by Jen, 2026-06-11)

1. **Real goal:** Marissa answers branded+Flow's actual inbound line — Jen's own front office, not a demo and not a client install.
2. **The line:** +19495065900 becomes the official branded+Flow business number (site, signatures, everywhere — rollout is its own spec).
3. **CIPA:** all-party consent disclosure goes inside Marissa's greeting ("…this call may be recorded…"). Applies to outbound greetings too. The line never comes out of the prompt.
4. **Go-live bar (all four gate go-live):**
   - Answer + detailed message + call lands in the Hub (transcript + summary)
   - Books real appointments on Jen's real calendar
   - Auto outbound follow-up: new lead → Marissa calls them back within minutes
   - (Later specs, not skipped: SMS alert to Jen on hot calls; warm transfer to Jen's cell)
5. **Calendar:** a Cal.com account already exists. Verify it against Jen's real calendar before changing anything.
6. **Workspace:** stand up `business-os/comms/` now, scoped to the receptionist ONLY. Inbox/email stay out of scope. NOT_READY.md comes down as part of spec 1.
7. **Acceptance:** Jen tests everything live herself. Scripted evidence from agents is supporting material, never the gate. Nothing is "done" until Jen's own calls pass.
8. **Outbound trigger:** automatic on new lead, with two guards — business-hours calling window, and only consented lead sources (form fills, callers, repliers) can reach the dialer. Scraped lists never dial. (Matches the standing no-cold-calls rule.)

## Approach

Audit first, then fix (chosen over fix-from-docs and one-big-spec). Reason: the live system has drifted from the docs before — the demo line sat on agent v49 for 17 days unnoticed. No mutation lands until the audit says what is actually live.

## The spec stack

Each spec is small, self-contained, and runs its own executor→validator loop inside the comms workspace. Order matters.

### Spec 1 — stand up comms

- Copy `_platform/foundation/workspace-template/` → `business-os/comms/`; delete `NOT_READY.md`.
- Directive scope: the AI phone receptionist only. Explicitly out of scope: inbox/email triage, the comms agent API.
- Skill bakes in the hard rules:
  - Voice config locked (11labs-Jenny @ 1.05 / vol 1.9 / interrupt 0.95 / delay 100ms / responsiveness 1.0) — no change without Jen's explicit yes.
  - Every Retell PATCH is followed by `POST /publish-agent`, then verified by independent GET. Unpublished = not done.
  - CIPA disclosure line never removed from any greeting, inbound or outbound.
  - No pricing quotes on calls; Marissa books, Jen closes.
- Done when: workspace files exist and Jen has read the directive.

### Spec 2 — live-system audit (read-only)

Run against the live services (Retell API, Twilio, n8n, Render, Cal.com) — not repo docs. Zero mutations. Output: PASS/FAIL per line, posted to Jen.

Inbound:
- Which agent + version +19495065900 actually points at; published or draft.
- Live greeting text — does it contain the CIPA line (expected: no).
- Voice config vs locked values.

Outbound:
- Which agent + version fires outbound (last known: v29, ~9 versions stale); published or draft.
- Outbound greeting — CIPA line present?
- What can actually trigger an outbound call today (`trigger-retell-call.js`, n8n flows) and which lead sources could reach a dialer (consent trace).

Pipeline:
- Webhook: `RETELL_WEBHOOK_SECRET` set; `/webhooks/retell/end-of-call-report` answers; n8n routing workflow active.
- Trace the most recent real call end-to-end: did it reach Airtable and the Hub?

Booking:
- Are `check_availability_cal` / `book_appointment_cal` configured on the live agent; which Cal.com account/event type; does Cal.com availability match Jen's real calendar.

### Specs 3+ — one fix-spec per confirmed gap

Written only after Jen has seen the audit. Likely candidates (audit decides the real list):

- **CIPA greeting** — add the disclosure to inbound + outbound prompts, publish, verify by GET; Jen calls and hears it.
- **Core loop** — whatever the call→Hub trace shows broken (webhook, n8n, Airtable, Hub write).
- **Booking** — fix Cal.com wiring only if the audit shows it broken; Jen books a real slot through Marissa.
- **Outbound speed-to-lead** — re-bind outbound to the current agent; wire new lead → auto-call with the hours window + consent guard. Biggest spec in the stack; stays its own compartment.
- **Official-number rollout** — +19495065900 onto the site, signatures, GBP. Last, after the line is proven.

### Acceptance (every fix-spec ends here)

Jen live-tests the scenario herself:
- Calls the line as a prospect → hears CIPA line → Marissa qualifies → books a real Zoom on Jen's calendar.
- Calls as a message-leaver → transcript + summary visible in the Hub.
- Submits a test lead → Marissa calls Jen back within the window.

Her calls are the gate. Agent evidence supports; it never substitutes.

## Error handling

- Spec 2 is read-only; it cannot break anything.
- Any executor→validator loop failing 3 times writes `LOOP_FAILED` to `ogevu-reports/` and stops, per OGEVU. Jen clears it before work resumes.

## Compliance notes

- CIPA: disclosure in every recorded call's greeting, both directions. (~$5k/violation exposure; callers are in CA.)
- Outbound AI calls only to people who provided their number (form, call, reply). Scraped lists = targeting intelligence only, never dialed.
- A2P 10DLC: blocks SMS to prospects, not voice. Tracked separately in finance outputs; not a gate for this stack.

## Out of scope

- Inbox/email triage (Triage pillar) — comms directive explicitly excludes it for now.
- SMS hot-call alerts to Jen and warm transfer to her cell — later specs, after go-live bar.
- Per-client receptionist installs (client-delivery factory) — separate thread.
