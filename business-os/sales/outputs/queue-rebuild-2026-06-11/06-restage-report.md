# restage report — queue hygiene 2026-06-11

**What this is:** the live approval queue purged of the rejected attempt-2 copy (which carried (949) 506-5900) and the stale May-era records, then restaged with the Jen-approved attempt-3 drafts from `02-drafts/`. NOTHING APPROVED, NOTHING SENT. Jen approves each one herself at https://bf-sales-agent.netlify.app/queue.

**Executed:** 2026-06-11, executor (sales workspace). Not marked done — validator re-verifies after this.

---

## Method chosen — reject + regenerate (strategy b), with code evidence

Route implementations read in `business-os/sales/sales-agent-api/index.js` and `lib/sales-model.js` before any call:

- **`PATCH /queue/:id` action `edit` was NOT used** — index.js line 651-663: `edit` wraps the record in `transitionLeadRecord(lead, 'approved-pending-send', { stageReason: 'queue-edit-approve' })`. It auto-approves. There is NO edit-without-approve path in the API.
- **`PATCH /queue/:id` action `reject` is safe** — index.js line 645-650: transitions to `closed-lost` (`stageReason: 'queue-reject'`). Never touches an approved state.
- The transition is legal: `lib/sales-model.js` line 47, `drafted: ['pending', 'approved-pending-send', 'closed-lost', 'do-not-contact']`.
- `closed-lost` records drop out of the queue: `GET /queue` (index.js line 566) filters to `['drafted', 'pending', 'approved-pending-send']`.
- **`POST /queue/generate` inserts as `drafted`** — index.js line 604 hard-codes `status: 'drafted'`. Same path the prior staging used.
- `evaluateLeadGuardrails` (sales-model.js line 335) never changes `status` — it only computes SLA/follow-up fields. No status drift from reads or writes.

So: reject the stale records, regenerate the 5 with attempt-3 copy. No approving action used anywhere.

**One caution for later:** `closed-lost` is in `TERMINAL_STATUSES` (sales-model.js line 284 blocks all transitions out). Rejection here is permanent at the API level — which is correct for ARCHIVE-verdict junk and superseded duplicates, and exactly why Element Homes was NOT rejected (below).

## What was rejected → closed-lost (21 records)

**The 5 stale-staged (attempt-2 bodies Jen rejected — all 5 confirmed carrying (949) 506-5900 before rejection; 3 also carried "stump"):**
lead-8u0tnr5w (Stallion), lead-4ivgs92n (Century Bay), lead-szw28x0j (Sanctuary), lead-oy8vo0pa (Superior ADUs), lead-6io4vyir (West Coast ADUs).

**16 of the 17 May-era records:**
- 14 ARCHIVE verdicts (per `00-summary.md` verdict table): lead-cno1nyht (KB Home), lead-k3f9lyp4 (CT Homes), lead-0jshjkaz + lead-92l5j81w (junk placeholders), lead-bmtjn0sj + sales-1779136719195-bjhqsh (quantumgrowthx form fill), lead-t9u6ho3c (coast2coast), lead-od84b61f (cabackyardhomes), sales-1779136709493-o8fppo (US Modular), lead-6l8g7chd + lead-qhsvkukp (sentry system addresses), lead-q8whe7ip + sales-1779136697005-fkqam3 (gibberish tests), sales-1779136694098-u10mbs (lumina customer@).
- 2 KEEP-duplicates superseded by the restaged drafts: lead-yhky82e1 (Century Bay old), lead-2krtg4nq (Superior ADUs old).

**NOT rejected — Element Homes (lead-o7vy36qw), 1 record, deliberate deviation from the brief:**
The task brief counted "15 ARCHIVE + 2 duplicates = 17." The actual verdict table (`00-summary.md`, corrected by the validator in attempt 2) is **14 ARCHIVE + 1 BORDERLINE + 2 duplicates**. The borderline one is Element Homes — verdict reads "BORDERLINE — Jen decides." Because `closed-lost` is terminal, rejecting it would have made Jen's ICP call for her. It stays in the queue as `drafted` with its old stale draft (subject "Website positioning question re: Element Homes"). **Jen: rule it in or out; if out, reject it from the queue UI; if in, it needs a fresh attempt-3-voice draft before approval.** Its stale draft must not be approved as-is.

## Restaged — 5 new records, all status `drafted`

Copy taken verbatim from the `02-drafts/` files (Subject line + body below the `---`). New IDs (POST /queue/generate assigns fresh ids; old ids are the closed attempt-2 records):

| New ID | Company | To | Subject |
|---|---|---|---|
| lead-txkjkp4z | Stallion Homes Construction | Carlos, info@stallionhomesca.com | quick question about Stallion's front office |
| lead-2f1blw89 | Century Bay Builders | info@centurybaybuildersca.com | quick question about Century Bay's front office |
| lead-sv0qz16a | Sanctuary Design & Build | Info@Sanctuary-DB.com | quick question about Sanctuary's front office |
| lead-f7tjwid7 | Superior ADUs - ADU Builders Orange County | info@superioradus.com | quick question about Superior ADUs' front office |
| lead-bzqpa2ug | West Coast ADUs | Rene, westcoastbuildinganddesign@gmail.com | quick question about West Coast's front office |

- **Century Bay gate flag carried over verbatim** in `personalizationPoint`: "FLAG FOR JEN BEFORE SEND - service-area check: record was scraped under the San Diego market but the site lists Bay Area service areas; confirm where they actually work." (plus the personalization facts).
- Superior ADUs' `personalizationPoint` note updated to reflect that its stale duplicate (lead-2krtg4nq) is now closed.
- Other metadata (contactName, city, source `queue-rebuild-2026-06-11`, best_channel email) carried from the prior staging.

## Before / after counts

- **Before:** 22 in queue, all `drafted` (17 May-era + 5 attempt-2 staged).
- **After:** **6 in queue** — the 5 restaged attempt-3 drafts + Element Homes (borderline, awaiting Jen). Delta: −21 closed, +5 created.
- Full pipeline (`GET /pipeline`): 27 leads total — 6 `drafted`, 21 `closed-lost`, **zero** in `approved-pending-send`, `sent`, or any other state.

## Verification (independent fresh GET /queue + GET /pipeline after all changes)

Per-record, all 5 restaged drafts, every check PASS:

| Check | lead-txkjkp4z | lead-2f1blw89 | lead-sv0qz16a | lead-f7tjwid7 | lead-bzqpa2ug |
|---|---|---|---|---|---|
| status = drafted | PASS | PASS | PASS | PASS | PASS |
| subject verbatim vs draft file | PASS | PASS | PASS | PASS | PASS |
| body verbatim vs draft file | PASS | PASS | PASS | PASS | PASS |
| no "949" anywhere (subj/body/personalization) | PASS | PASS | PASS | PASS | PASS |
| no "stump" | PASS | PASS | PASS | PASS | PASS |
| reply CTA present | PASS | PASS | PASS | PASS | PASS |
| blocked_reasons empty | PASS | PASS | PASS | PASS | PASS |
| gate flag preserved | n/a | PASS | n/a | n/a | n/a |

- The verbatim compare parsed subject + body directly from the `02-drafts/*.md` files on disk — independent of the strings used to stage.
- All 21 rejected ids confirmed `closed-lost` in the pipeline. Element Homes confirmed still `drafted`.
- **Nothing anywhere is in an approved or sent state.** `POST /queue/:id/send` was never called; no `approve` or `edit` action was ever issued.

## Auth note

Key read in-shell from `_platform/mcp-server/.env` (`SALES_AGENT_API_KEYS`, Phase 1 internal agent auth), used as `x-api-key` header only. Never printed, never written to any file.

---

**What Jen sees at https://bf-sales-agent.netlify.app/queue:** 6 rows — 5 clean attempt-3 drafts ready for her approve/reject, plus Element Homes awaiting her borderline ruling (do not approve its stale draft). Nothing sends without her per-draft yes.

**Next:** validator re-verifies this restage; Jen rules on Element Homes.
