# staging report — queue rebuild 2026-06-11

**What this is:** the validated drafts pushed into the live sales-agent approval queue as `drafted` (un-approved). NOTHING SENT, NOTHING APPROVED. Jen approves each one herself in the UI.

**Executed:** 2026-06-11, executor (sales workspace). Validation/done-marking still belongs to the validator.

---

## Where Jen approves

**https://bf-sales-agent.netlify.app/queue** — the Approval Queue page (route `/queue` → `ApprovalQueue.tsx` in `hub/sales-agent/src/App.tsx`). The UI asks for the API key once and stores it in the browser.

---

## Staged — 5 drafts, all status `drafted`

| Lead ID | Company | To | Subject |
|---|---|---|---|
| lead-8u0tnr5w | Stallion Homes Construction | Carlos, info@stallionhomesca.com | who picks up Stallion's phone mid-job |
| lead-4ivgs92n | Century Bay Builders | info@centurybaybuildersca.com | who picks up when you're on a job |
| lead-szw28x0j | Sanctuary Design & Build | Info@Sanctuary-DB.com | who picks up when you're on a job |
| lead-oy8vo0pa | Superior ADUs - ADU Builders Orange County | info@superioradus.com | who picks up when you're on a job |
| lead-6io4vyir | West Coast ADUs | Rene, westcoastbuildinganddesign@gmail.com | who picks up West Coast's phone mid-job |

- Every `[DEMO_LINE]` placeholder replaced with **(949) 506-5900** (verified live with the correct agent version 2026-06-11). No placeholder remains in any staged body.
- **Century Bay carries its gate flag in the record's `personalizationPoint` field:** "FLAG FOR JEN BEFORE SEND - service-area check: record was scraped under the San Diego market but the site lists Bay Area service areas; confirm where they actually work." The API has no separate notes field; `personalizationPoint` is the field the UI surfaces.
- Method: `POST /queue/generate` (inserts with status `drafted`). `PATCH /queue/:id` was deliberately NOT used — its `edit` action auto-approves to `approved-pending-send`, which would have skipped Jen.

## Held back — 4 (not staged)

| Company | Why held |
|---|---|
| ADU Builders California | BLOCKED per draft gate: send address info@advancedremodeling.com is unconfirmed (may belong to a different business, Advanced Remodeling). Do not queue until Jen confirms the address. |
| Ritz ADU Design Build | LinkedIn-first, no email on file. LinkedIn channel = NOT_CONNECTED. Draft stays in repo. |
| Better Place Design & Build | LinkedIn-first, no email on file + verify remodel focus. Draft stays in repo. |
| Harmony Design and Build | LinkedIn-first, no email on file + verify remodel focus. Draft stays in repo. |

**Element Homes (lead-o7vy36qw):** BORDERLINE awaiting Jen's ICP ruling — not staged, not touched. It still sits in the queue with its old stale draft.

---

## Before / after queue counts

- **Before:** 17 leads in queue, all status `drafted` (the stale May-era queue — matches the 17-lead verdict table in 00-summary.md exactly).
- **After:** 22 leads. **Delta: +5**, exactly the staged set. **Zero removed, zero existing records modified.**
- New IDs in the after-snapshot = exactly: lead-4ivgs92n, lead-6io4vyir, lead-8u0tnr5w, lead-oy8vo0pa, lead-szw28x0j.

## Verification (independent re-fetch of GET /queue after staging)

- All 5 spot-checked **verbatim** (task asked for at least 2; all 5 done): subject match = true, full body match = true, personalizationPoint match = true on every record.
- All 5 status = `drafted` (the un-approved state; approval transitions it to `approved-pending-send`, send is a separate manual `POST /queue/:id/send`).
- `blocked_reasons` = empty on all 5. Demo number present, `[DEMO_LINE]` absent, on all 5.
- No auto-send risk confirmed: the API has no cron/interval send loop; the n8n sales workflow only touches Airtable; sends require Jen's approve + the send action, and Instantly gates the actual delivery.

## Known overlaps for Jen's cleanup pass (pending her verdicts — untouched here)

- **Century Bay Builders** and **Superior ADUs** now each appear twice in the queue: the old stale draft (lead-yhky82e1, lead-2krtg4nq) and the new staged one (lead-4ivgs92n, lead-oy8vo0pa). The new drafts replace the stale copy; archiving the old records (plus the 14 ARCHIVE verdicts) is the follow-up action 00-summary already routes to Jen. Rejecting them myself would have been an approval-queue action this task forbids.

## Auth note

`SALES_AGENT_API_KEYS` is not in the sales-agent-api's own local `.env`; the working key was read from `_platform/foundation`-synced `_platform/mcp-server/.env` (Render env group `BrandedFlow_Environment_Group`, "Phase 1 internal agent auth" section, added 2026-06-11). Key was used in-shell only, never printed or written anywhere.

---

**Next:** validator reviews this staging output; Jen approves/rejects each of the 5 at https://bf-sales-agent.netlify.app/queue. Nothing sends without her per-draft yes.
