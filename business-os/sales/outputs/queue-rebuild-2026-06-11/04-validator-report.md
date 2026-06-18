# validator report, queue rebuild 2026-06-11

**Validator run:** 2026-06-11. Read-only validation. Sources of truth read directly: project `CLAUDE.md` ("What branded+Flow is"), `_platform/foundation/brand/BRAND_MESSAGING.md` (incl. the heart section), `docs/pricing.md`, `business-os/sales/sales-agent-api/data/prospects.json` (66 records), `leads.json` (17 records), and git history of all three governing files. Mechanical checks run by grep, not taken from the executor's self-check.

**Overall verdict: FAIL.** 8 of 9 drafts pass. 1 draft fails on a misattributed prospect fact. 1 of 17 stale-queue verdicts fails on a reason that contradicts the data. All three governing-file changes pass. Per the loop rule, the two failures go back to the executor; this is attempt 1 of 3.

---

## Mechanical sweep (verified by grep, scope = `01-sequence.md` + `02-drafts/`)

| Check | Result |
|---|---|
| Em-dashes (all unicode variants) | 0 in sequence and drafts. PASS. (00-summary.md and the governing files use em-dashes; those are internal docs, allowed.) |
| Banned words (elevate, unlock, seamless, bespoke, transform, leverage, ecosystem, cutting-edge, tailored, empower, streamline, robust) | 0 in copy. Only appearances anywhere are the ban-lists themselves. PASS. |
| Dollar figures | 0 in sequence and drafts. PASS. (Directive carries $1,500/$2,000/$1,200 as internal anchor; matches `docs/pricing.md` exactly and keeps the public "priced on a call" posture. Allowed.) |
| Retired names (Field Flow, Legacy Loop, Foundation/Elevate, SiteSignal/SiteSync, Sarah) | 0 in copy. Appear only inside ban-lists and the historical note in 00-summary. PASS. |
| `[DEMO_LINE]` | Intact: 1 per draft (9), 4 in the sequence. No real phone number anywhere in copy. PASS. |
| Signed as Jen | All 9 drafts and all 3 touches sign "Jen" with the correct `branded+Flow` wordmark. PASS. |
| Exclamation points / emoji / fake scarcity | None. PASS. |

## Pitch discipline (against CLAUDE.md "THE PITCH")

- Every draft and every touch carries all five pillars in one plain sentence with equal weight: answers every call (Answer), inbox into one daily list (Triage), follow-up on existing leads (Follow-up), Google and social presence kept alive (Visibility), one dashboard (Hub). PASS.
- Receptionist never pitched alone. The demo line is positioned as proof, and touch 2 explicitly de-commoditizes ("This isn't a phone bot"). PASS.
- Visibility never sold as lead-gen: "keeps your Google and social presence alive," "the leads you already have." No "more leads" promise anywhere. PASS.
- No unbackable claims: no project-status resolution, no proposals, no quoting money. Touch 2's "Nothing goes out to a customer without your yes" matches the approval model. PASS.
- Voice matches the heart section: owner at the desk in the evening, never "you on a ladder" (West Coast ADUs says "hands-in-the-dirt work" about the WORK, then bets the owner also runs the phone; acceptable). Jen as one of them, glazing business confirmed in BRAND_MESSAGING. Recognition jolt leads every touch 1. PASS.
- Advisory, not a fail: touch-1 subject + CTA are both Answer-pillar-flavored. The body keeps the bundle equal-weight, so the "never lead with the receptionist alone" rule holds, but if Jen wants the hook itself varied across the five pains, say so before send.

---

## Per-draft verdicts (personalization cross-checked against prospects.json)

| Draft | Verdict | Evidence |
|---|---|---|
| stallion-homes-construction | **PASS** | Carlos = named owner in data. "Kitchen and bath work" = "Kitchen remodeling / Interior home renovation with bathroom and kitchen updates" in data. "San Diego up to Oceanside" = listed service areas. No invented facts. |
| century-bay-builders | **PASS** | "Kitchen remodel through multiple design rounds" and "three-bath and laundry job" both verbatim-supported by the record. Bay Area service-area conflict correctly flagged for Jen before send. |
| sanctuary-design-build | **PASS** | "Straight five-star record in Orange County" = "perfect 5-star rating and active reviews" in the scoring rationale, North Tustin = OC. Executor's own flag (site check before send) is right. |
| superior-adus | **PASS** | "Perfect rating across 27 reviews" and "runs lean" both in the scoring rationale. Borderline ADU fit correctly gated on Jen. |
| west-coast-adus | **FAIL** | One misattributed fact. Draft line: "the one you built over a garage with all that trenching and panel work." Data: the over-garage 2-bed ADU had "complex electrical and trenching work"; the "electrical panel upgrade" belongs to a DIFFERENT project (the 750 sq ft ADU). "Panel work" on the over-garage build is not in the data. In a personalization line, a detail the owner knows is wrong kills the whole jolt. Fix: drop "and panel" or reference the 750 sq ft job explicitly. Everything else in the draft (Rene, La Mesa, 1,200 sq ft, 2-car garage, 2023) checks out. |
| ritz-adu-design-build | **PASS** | Pfeifers garage conversion and Taylors 2-bed in garage footprint both verbatim in data; "projects named after clients" true (Pfeifers, Gills, Taylors). "Owner-run" framed as a general inference, not a claim about Ritz (data says no owner identified, so keep it an inference). Correctly blocked for email, LinkedIn-first. |
| better-place-design-build | **PASS** | Zero facts claimed; generic-honest opener; design-build + San Diego from name and record. Correctly blocked for email. |
| harmony-design-and-build | **PASS** | Same as Better Place. Note: its copy is identical to Better Place except the name; fine for LinkedIn-first, but do not let both ride in one email batch unchanged. |
| adu-builders-california | **PASS** | Zero facts claimed; both flags (borderline ICP, Sacramento/non-SoCal) carried in metadata. Mismatched email domain (advancedremodeling.com) noted in the record and the draft. |

**Drafts: 8 PASS / 1 FAIL.**

**Deliverability advisory (executor's own skill, "never identical bodies across a batch"):** the 6 email-ready drafts share a word-for-word identical body after the opening line. Openers are personalized, so the hard rules pass, but a same-day batch of near-identical bodies is a spam-filter risk the skill itself warns about. Vary one mid-body sentence per draft or stagger sends.

---

## Governing-file changes

| File | Verdict | Findings |
|---|---|---|
| `directive.md` | **PASS** | Offer, five pillars, pitch, does-NOT list, retired names, no-pilots, no-cold-calls: all faithful to CLAUDE.md. Pricing block matches `docs/pricing.md` exactly (numbers, founding-rate terms, public posture). Confirmed it fixed the dead `operating-contract.md` inherit (file is deleted) and the dead API URL. "Electricians" as later vertical is sourced (docs/what-we-sell.md:137), not freelanced. Two inherited (pre-existing, not introduced) dead pointers: "Definition of Done: see `validators/`" and "Writeback: see `writeback/`" point at EMPTY directories. Not a fail of this change; log it as a follow-up. |
| `skills/cold-email-process.md` | **PASS** | Hard rules match CLAUDE.md + BRAND_MESSAGING (no prices, banned words, retired names, no lead-gen claims, no invented facts, no emoji/exclamation, [DEMO_LINE] gate). Recognition-jolt strategy matches the heart section. Nothing freelanced. |
| `prospecting-rules.md` | **PASS** | Verified against git: the old version really did list "Remodel-only company" and "Kitchen and bath company" as bad fit. New good/bad lists match the locked ICP exactly (production/franchise/pure-new-construction/flippers/commercial/single-trade excluded). Borderline bucket (ADU specialists, non-SoCal, custom-with-remodel) routes to Jen, consistent with "custom builders = later/secondary." The beyond-mission scope was disclosed in 00-summary item 6; justified, since the directive depends on this file and it directly contradicted the locked ICP. |

---

## ICP verdict spot-checks

**Passes (3 of 9 checked): all defensible.**
- Stallion: kitchen/bath remodels + named owner in data. Solid.
- Century Bay: positioned remodel specialist in data, with the Bay Area flag carried.
- West Coast ADUs: ADU/addition specialist, correctly held at borderline for Jen.

Also checked for missed passes across all 66 records: California Home Builders (custom-primary, one remodel project, no email), Perpetual Homes ADU and Wellmade (both prefab/modular product companies, explicit bad-fit) were correctly skipped. No defensible remodeler was left out.

**Archives (4 of 15 checked): 3 defensible, 1 FAIL.**
- KB Home (lead-cno1nyht): national production builder. ARCHIVE correct.
- CT Homes (lead-k3f9lyp4): prospects.json confirms "fix-and-flip... buys existing properties and renovates them." ARCHIVE correct.
- Junk records (email@email.com, Hhh Hhh, sentry-next.wixpress.com): confirmed in leads.json. ARCHIVE correct.
- **Element Homes (lead-o7vy36qw): FAIL on the stated reason.** The verdict says "Pure new-construction custom builder." The prospect record says the opposite: "the website heavily emphasizes kitchen/bath remodeling, ADUs" with "$1M+ remodeling projects mentioned." Under the executor's OWN new prospecting-rules, custom-with-substantial-remodel plus non-SoCal = borderline, flag for Jen, not a flat archive on a wrong reason. The disposition may still end up ARCHIVE (Sunnyvale HQ, custom-primary), but the reason as written contradicts the data and the rules. Fix the row: either re-classify as borderline for Jen or restate the reason accurately.

---

## What goes back to the executor (2 fixes)

1. **west-coast-adus.md:** remove or correct "and panel work" in the over-garage sentence (the panel upgrade belongs to the 750 sq ft ADU project). One line.
2. **00-summary.md, stale-queue row 3 (Element Homes):** reason contradicts prospects.json and the new prospecting-rules. Re-classify as borderline-for-Jen or restate the reason (non-SoCal + custom-primary), not "pure new-construction."

Advisory (no loop required, surface to Jen with the resend): vary the mid-body across the 6 email-ready drafts before any batch send; clean up the directive's empty `validators/` and `writeback/` pointers as a follow-up task.

**Attempt count: 1 of 3. Work is NOT marked done.**

---

# ATTEMPT 2 — re-validation, 2026-06-11

**Validator run:** 2026-06-11, read-only. All checks re-run from sources, not taken from the executor's self-check: prospects.json read directly, mechanical sweep re-run by grep/script, body variance verified by paragraph-comparison script. Jen edited files mid-flight (ADU-fit confirmation in 00-summary, ADU Builders send-address blocker, reworded glazing line); her edits are authoritative and were validated for factual consistency only, not style.

## Overall verdict: PASS

Work is validated and ready for Jen's approval surface (the sales-agent Approval Queue). Nothing sends without her explicit yes; the `[DEMO_LINE]` placeholder and the two per-draft blockers (Century Bay service area, ADU Builders CA send address) still gate individual sends.

## Per-fix verdicts

| Prior FAIL | Verdict | Evidence |
|---|---|---|
| 1. west-coast-adus.md misattributed "panel work" | **FIXED — PASS** | Draft line now reads "the one you built over a garage with all that electrical and trenching work." prospects.json (prospect-westcoastbuildinganddesign-gmail-com) lists the over-garage project as "2-bedroom ADU over garage with complex electrical and trenching work" — verbatim match. The panel upgrade stays correctly with the 750 sq ft project, which the draft no longer references in copy. All other facts (Rene, La Mesa, 1,200 sq ft, 2-car garage, 2023) re-verified, still correct. |
| 2. Element Homes wrong-reason ARCHIVE | **FIXED — PASS** | 00-summary row 3 now reads BORDERLINE, Jen decides, with the for/against case. Both sides verified against the record (lead-o7vy36qw / Element Homes prospect): "$1M+ remodeling projects mentioned" and "website heavily emphasizes kitchen/bath remodeling, ADUs" (for) and 8,821 sq ft Brentwood Park custom build + Sunnyvale HQ (against) are all in prospects.json. Counts consistent everywhere they appear: 00-summary header KEEP 2 / BORDERLINE 1 / ARCHIVE 14, table rows sum 2+1+14=17, "What needs Jen's yes" item 4 says 14 archives + Element borderline, 03-validation changelog states the same counts. |
| 3. Identical bodies across the email batch (advisory) | **FIXED — PASS** | Script-checked: 0 duplicate body paragraphs across the 6 email-ready drafts. Each leads with a different pain and structure. One precision note: Stallion and ADU Builders CA both open on the missed-calls pain, with clearly different wording and structure — the executor's changelog says exactly that, so the claim is honest and the deliverability substance (no identical paragraphs) holds. |

## Mechanical sweep (re-run, all changed files)

- Copy (01-sequence.md + all 9 drafts): 0 em-dashes (all unicode variants), 0 banned words, 0 dollar figures, 0 retired names, `[DEMO_LINE]` exactly 1x per draft + 4x in sequence, no real phone numbers in copy, every draft signs Jen / branded+Flow. PASS.
- Internal docs (00-summary.md, 03-validation.md): em-dashes, retired names, and dollar figures appear only in ban-list quotations, historical notes ("retired Sarah/$2,500 demo offer"), and direct quotes of prospect-record data. Allowed per the attempt-1 scoping (hard rules bind copy, not internal docs). PASS.
- 5-pillar discipline re-checked in all 6 rewritten bodies: every body carries all five pillars in one plain sentence, equal weight; receptionist never alone; visibility stays presence-only ("leads you already have", no lead-gen claim). PASS.

## Regression check on the 8 previously-passing drafts

- 5 rewritten email bodies (Stallion, Century Bay, Sanctuary, Superior, ADU Builders CA) re-verified fact-by-fact against prospects.json: Stallion's kitchen/bath work + San Diego-to-Oceanside + Escondido all in the record; Century Bay's multi-iteration kitchen remodel + 3-bath-and-laundry job verbatim in the record (Bay Area flag still carried); Sanctuary's 5-star OC record = rating 5, North Tustin, "perfect 5-star rating and active reviews" in the rationale; Superior's "perfect rating across 27 reviews" + "runs lean" = rating 5, 27 reviews, "lean operation" in the rationale; ADU Builders CA still claims zero facts and carries both flags plus Jen's send-address blocker. No invented facts introduced. PASS.
- 3 LinkedIn-first drafts (Ritz, Better Place, Harmony) and 01-sequence.md: unchanged except Jen's glazing-line rewording, hard rules re-swept clean. Better Place and Harmony remain near-identical to each other — known, flagged in attempt 1, both blocked for email, not a regression. PASS.
- 01-sequence.md: structure, pillar coverage, and honesty rules intact. PASS.

## The known mismatch — ruling: bookkeeping note, NOT a fail

03-validation's per-draft table (and the ICP-basis metadata in the Superior / West Coast / Ritz draft headers) still says "Borderline... Jen rules on ADU-specialist fit," while 00-summary records Jen's confirmation (ADU-specialist shops ARE in the ICP, 2026-06-11). Same class: 00-summary's intro line still says "(4 solid, 5 borderline)" while the fit labels Jen updated now show 6 solid. Ruling: **resolved by Jen's edit, no attempt 3.** Reasons: (a) 00-summary is the decision surface and carries her confirmation; (b) the lag is conservative — it claims a gate Jen already cleared, so there is zero risk of an unapproved send; (c) no copy, verdict, or count is affected. Recorded here so the stale lines get cleaned up in normal course, not via the loop.

## Residual advisories for Jen (no loop, surface with the approval)

1. 4 of the 6 email-ready drafts share the identical subject line ("who picks up when you're on a job") — by design from the sequence template, but in a same-day batch it is a spam-fingerprint surface. Stagger sends or vary two subjects.
2. Carried from attempt 1: directive's empty `validators/` and `writeback/` pointers; Better Place / Harmony must not ride in one batch unchanged if emails are ever found.
3. Per-send gates still open: `[DEMO_LINE]` fill (live + CIPA-compliant line), Century Bay service-area confirmation, ADU Builders CA send-address confirmation (Jen's blocker), Element Homes borderline ruling.

**Attempt count: 2 of 3. VALIDATION PASSED. Ready for Jen's Approval Queue. No sends, no archives, no data writes until her yes.**
