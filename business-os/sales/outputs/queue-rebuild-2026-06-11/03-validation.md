# self-check, queue rebuild 2026-06-11 — attempt 3 (voice rewrite)

Executor self-check only. The validator still owns pass/fail; this work is NOT marked done.

**Attempt 3 (2026-06-11):** Jen rejected the attempt-2 register ("used car salesman") and approved a canonical template (the Stallion email). This attempt rewrote the 5 email-ready drafts, the 3-touch sequence, and the cold-email playbook in that voice, and removed `[DEMO_LINE]` everywhere. The 4 blocked/LinkedIn-first drafts got exactly one change each: stump-it/demo-line closer replaced with the reply CTA.

All mechanical checks below re-run by grep over `01-sequence.md`, `02-drafts/`, and `skills/cold-email-process.md` on 2026-06-11 (attempt 3).

## Mechanical checks

| Check | Result |
|---|---|
| Banned words (elevate, unlock, seamless, bespoke, transform, leverage, ecosystem, cutting-edge, tailored, empower, streamline, robust) | 0 found |
| Dollar figures (`$` + digit) | 0 found |
| Retired names (Field Flow, Legacy Loop, Foundation/Elevate tiers, SiteSignal, SiteSync, Sarah) | 0 found |
| `[DEMO_LINE]` | 0 in any draft or sequence touch. One remaining mention is the playbook rule stating it is gone. No phone number anywhere in copy. |
| Stump-it / dare language | 0 in copy. One remaining mention is the sequence design note stating the ban. |
| Em-dashes per email | Stallion = 1 (Jen-approved, in her template verbatim). All other drafts = 0. Sequence file = 1, in the personalization-slots metadata line, not in email copy; the three touch bodies carry 0. Within the ≤1 limit everywhere. |
| Apologetic openers ("hope you don't mind") | 0 found |
| Fake scarcity / urgency / countdowns | none; touch 3 names one honest cost (leads going cold) and leaves the door open |
| Lead-gen claims | none; "every lead followed up before it goes cold" works the leads they already have; "Google presence kept alive" is presence only |
| CTA | reply in every draft and every sequence touch; no demo number, no call-me ask |
| Pitch shape | all five pillars in one "What you'd get:" sentence, equal weight, every touch-1; receptionist never pitched alone; each draft ends the list with the trade-adapted "You [verb]. It runs the front office." |
| Signature | every email signs as Jen; touch 1 and touch 3 add branded+Flow |
| Template fidelity | Stallion = the Jen-approved template verbatim. The other four follow its four-part structure with a unique verified observation each. |

## Per-draft fact sourcing (every personalization claim traced to prospects.json)

| Draft | Observation used | Source in prospects.json | Flags |
|---|---|---|---|
| stallion-homes-construction | kitchen and bath work; San Diego to Oceanside territory | personalizationPoint: "Kitchen remodeling \| Interior home renovation with bathroom and kitchen updates"; service areas "San Diego, Chula Vista, Escondido, Oceanside, Carlsbad" | none |
| century-bay-builders | kitchen remodel through multiple design rounds; three-bathroom and laundry job | personalizationPoint: "Kitchen remodel with multiple design iterations \| 3 bathroom and laundry room remodel" | service area says Bay Area; copy makes no geography claim; confirm before send |
| sanctuary-design-build | five-star rating, reviews still coming, OC design-build | record: rating 5, reviewCount 21, "active reviews," Orange County, design-build positioning per rationale | rationale-based fit; quick site check recommended |
| superior-adus | perfect rating across 27 reviews, OC ADU shop | record: rating 5, reviewCount 27, Irvine/Orange County, ADU design-build | ADU-specialist fit confirmed by Jen 2026-06-11 |
| west-coast-adus | 1,200 sq ft ADU with 2-car garage in La Mesa; ADU over garage with electrical and trenching work | personalizationPoint: "1,200 sq ft ADU with 2-car garage in La Mesa (2023) \| 2-bedroom ADU over garage with complex electrical and trenching work" | gmail contact address; owner Rene named in record |

Founder facts used (all drafts): 20+ years in construction, family glazing business, COVID took it, builds AI front offices. All within the approved founder-fact list. Engineering certificate not used.

## Untouched-draft check (4 blocked/LinkedIn-first)

| Draft | Change made | Everything else |
|---|---|---|
| ritz-adu-design-build | stump-it/[DEMO_LINE] closer → reply CTA | unchanged |
| better-place-design-build | stump-it/[DEMO_LINE] closer → reply CTA | unchanged |
| harmony-design-and-build | stump-it/[DEMO_LINE] closer → reply CTA | unchanged |
| adu-builders-california | stump-it/[DEMO_LINE] closer → reply CTA | unchanged; still BLOCKED FOR SEND until the info@advancedremodeling.com address is confirmed as theirs |

These four still carry the older attempt-2 body voice. They are not in the sendable batch (no email / blocked), so they were left as the mission directed. If any gets unblocked, rewrite it to the template before queueing.

## Honest gaps

- The five sendable drafts share the template's paragraph-2 (Jen's story) and paragraph-4 (CTA) sentences nearly verbatim — that is the template working as Jen approved it. Variance lives in the subject, the observation, the trade wording, and the "What you'd get" phrasing. If deliverability dedup becomes a concern at volume, vary paragraph 2 per batch; flagging, not fixing, since the template is the approved standard.
- Sanctuary and Superior observations lean on the scrape's review data (rating/count), not raw page text. A 2-minute site check per prospect before send closes that gap.
- Century Bay geography (Bay Area vs San Diego) still needs Jen's confirm before send.
- `leads.json` and `prospects.json` were read, never written.
- No API calls, no sends, no commits, no deploys in this run.
