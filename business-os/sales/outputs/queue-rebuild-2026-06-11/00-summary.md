# queue rebuild — 2026-06-11

**What this is:** the cold-email outreach rebuilt against the locked offer (5-pillar AI front office, small owner-led residential remodelers). Replaces the stale May-era queue that pitched $5M+ SoCal custom home builders and the retired Sarah/$2,500 demo offer.

**Status:** EXECUTOR OUTPUT — not validated, nothing sent. Goes to the validator next, then Jen.

---

## What changed

| File | Change |
|---|---|
| `business-os/sales/directive.md` | Rewritten to the locked offer: remodeler ICP, 5-pillar bundle, pricing as internal anchor only (public = priced on a call, never in cold emails), all-five-pains pitch, retired-names ban, no-cold-calls, `[DEMO_LINE]` gate. Also fixed the dead `operating-contract.md` inherit link and the dead `sales-agent-api.onrender.com` URL. |
| `business-os/sales/skills/cold-email-process.md` | Rebuilt twice. First pass: remodeler positioning + hard rules. Second pass (voice rewrite, 2026-06-11): the Jen-approved canonical template (Stallion email) is now THE standard; CTA is reply, demo line removed; youtube-cold-email-transcript.md marked RETIRED as a style source. |
| `business-os/sales/prospecting-rules.md` | The old version listed remodelers and kitchen & bath as BAD fit — exactly inverted from the locked ICP, and the directive points to this file for scoring. Flipped good/bad-fit lists to the remodeler ICP, added a borderline bucket (ADU specialists, non-SoCal, custom-with-remodel). Flagging because the mission named only the directive + playbook explicitly. |
| `business-os/sales/source-material/` | NOT touched — historical reference. The directive now says never to copy offers from it (Sarah, $2,500 starter, Foundation/Elevate all live there). |
| `sales-agent-api/data/*.json` | NOT touched — verdicts below are recommendations; actually archiving the lead records is an action for after validation + Jen's yes. |

---

## Prospect filter result

66 records in `prospects.json` → ~45 unique companies after dedupe → **9 pass the remodeler ICP** (4 solid, 5 borderline). The list was scraped under the OLD custom-builder ICP, so most of it is pure new-construction customs, luxury builders, Toll Brothers/KB Home, a franchise (G.J. Gardner), prefab outfits, and a realtor. Drafts written for all 9 passers (mission asked for 10; only 9 are defensible without inventing fit).

| # | Company | Fit | Channel |
|---|---|---|---|
| 1 | Stallion Homes Construction (San Diego) | Solid — kitchen/bath remodels, owner Carlos | email |
| 2 | Century Bay Builders | Solid — remodel specialist; confirm service area (site says Bay Area) | email |
| 3 | Sanctuary Design & Build (North Tustin) | Solid — design-forward remodeler per scrape | email |
| 4 | Superior ADUs (Irvine) | Solid — ADU design-build (ADU specialists confirmed in ICP by Jen 2026-06-11) | email |
| 5 | West Coast ADUs (Santee) | Solid — ADUs/additions, owner Rene (ADU fit confirmed by Jen 2026-06-11) | email |
| 6 | Ritz ADU Design Build (San Diego) | Solid — garage conversions (ADU fit confirmed by Jen 2026-06-11) | NO EMAIL — LinkedIn-first |
| 7 | Better Place Design & Build (San Diego) | Borderline — design-build, thin data | NO EMAIL — LinkedIn-first |
| 8 | Harmony Design and Build (San Diego) | Borderline — design-build, thin data | NO EMAIL — LinkedIn-first |
| 9 | ADU Builders California (Sacramento) | Flagged — outside SoCal (geography; ADU fit itself confirmed by Jen 2026-06-11). BLOCKED FOR SEND: confirm info@advancedremodeling.com belongs to this company before queueing | email |

---

## Stale-queue verdict — the 17 leads.json drafts

**KEEP 2 / BORDERLINE 1 / ARCHIVE 14.** KEEP = fits remodeler ICP, copy redrafted in `02-drafts/`. BORDERLINE = Jen decides. ARCHIVE = wrong ICP or junk record.

| # | Lead (id) | Verdict | Reason |
|---|---|---|---|
| 1 | KB Home San Diego Design Studio (lead-cno1nyht) | ARCHIVE | National production builder — explicitly excluded ICP. |
| 2 | Century Bay Builders (lead-yhky82e1) | **KEEP** | Remodel specialist (kitchens, baths, laundry, makeovers) — redrafted. |
| 3 | Element Homes (lead-o7vy36qw) | **BORDERLINE — Jen decides** | For: its record says the site heavily emphasizes kitchen/bath remodeling and ADUs, with $1M+ remodel projects mentioned, which the prospecting rules route to the borderline bucket. Against: the portfolio is custom-home-primary (8,821 sq ft Brentwood Park build) and HQ is Sunnyvale, outside SoCal. |
| 4 | CT Homes, LLC (lead-k3f9lyp4) | ARCHIVE | Fix-and-flip investor remodeling its own inventory, not serving homeowner clients. |
| 5 | "Business Owner's company" / email@email.com (lead-0jshjkaz) | ARCHIVE | Junk record — placeholder name and invalid test email. |
| 6 | "Business Owner's company" / email@email.com (lead-92l5j81w) | ARCHIVE | Duplicate of the same junk record. |
| 7 | Kara / kara@quantumgrowthx.ai (lead-bmtjn0sj) | ARCHIVE | Not a remodeler — AI/growth-vendor form fill, no company data. |
| 8 | Kara / kara@quantumgrowthx.ai (sales-1779136719195) | ARCHIVE | Duplicate of the same form fill. |
| 9 | info@coast2coasthomebuilders.com (lead-t9u6ho3c) | ARCHIVE | Home-builder domain, zero verifiable remodeler evidence, no name or company data. |
| 10 | frank@cabackyardhomes.com (lead-od84b61f) | ARCHIVE | Backyard-home/ADU new-build domain, no verifiable data beyond the address. |
| 11 | info@usmodularinc.com (sales-1779136709493) | ARCHIVE | Modular construction company — prefab product, not a remodeler. |
| 12 | sentry-next.wixpress.com address (lead-6l8g7chd) | ARCHIVE | Not a person — a Wix error-monitoring system address captured by mistake. |
| 13 | Hhh Hhh / aaaa@piz.com (lead-q8whe7ip) | ARCHIVE | Gibberish website-form test. |
| 14 | Hhh Hhh / aaaa@piz.com (sales-1779136697005) | ARCHIVE | Duplicate gibberish test. |
| 15 | sentry-next.wixpress.com address (lead-qhsvkukp) | ARCHIVE | Duplicate system-address capture. |
| 16 | customer@luminabuildersinc.com (sales-1779136694098) | ARCHIVE | No company data, unverifiable ICP, and "customer@" is not an owner mailbox. |
| 17 | Superior ADUs (lead-2krtg4nq) | **KEEP** | Owner-led OC ADU design-build, real contact data; borderline ICP, redrafted. |

---

## What needs Jen's yes

1. **The borderline ICP call — RESOLVED 2026-06-11:** Jen confirmed ADU-specialist design-build shops are IN the ICP. Prospecting-rules moved them to good fit; fit labels above updated. Geography and data-quality flags still stand on their own.
2. **Demo line — REMOVED 2026-06-11:** the voice rewrite dropped `[DEMO_LINE]` entirely. The CTA in every draft and every sequence touch is reply, not call. No draft depends on the Marissa line being live anymore. (CIPA compliance still gates live client calls, but it no longer blocks this queue.)
3. **Send approval:** per the directive, no batch goes out without her explicit yes. Nothing has been sent, queued, or written to Airtable/leads.json.
4. **Archive action:** the 14 ARCHIVE leads still sit in `leads.json` with status `drafted`. Cleaning that file is a follow-up task after she confirms the verdicts. Element Homes (row 3) is now BORDERLINE, not archived: Jen rules on it.
5. **Pipeline depth:** only 9 sendable prospects (6 with email) survived a 66-record list. The scrape targeting needs a remodeler-keyword rerun (kitchen remodel, bath remodel, home renovation, design-build remodel) — that's a new request for the orchestrator, not done here.
6. **Prospecting-rules.md update** was one file beyond the two the mission named — done because the directive depends on it and it directly contradicted the locked ICP. Revert if she disagrees.

---

## Changelog — attempt 2 (2026-06-11, executor fixes after validator FAIL)

1. **`02-drafts/west-coast-adus.md` (validator fix 1):** the opener claimed "panel work" on the over-garage ADU. prospects.json ties the electrical panel upgrade to the 750 sq ft ADU project; the over-garage build had "complex electrical and trenching work." The line now says "electrical and trenching work," matching the record verbatim. No other facts changed.
2. **Stale-queue row 3, Element Homes (validator fix 2):** was ARCHIVE with the reason "pure new-construction custom builder," which contradicts its record ($1M+ remodel projects, site heavily emphasizing kitchen/bath remodeling and ADUs). Re-classified **BORDERLINE — Jen decides** with the case for and against in the row. Counts updated to KEEP 2 / BORDERLINE 1 / ARCHIVE 14.
3. **Validator advisory (body variance):** the 6 email-ready drafts shared a word-for-word identical body after the opener. Each body now has its own structure, rhythm, and lead pain: Stallion = missed calls, Century Bay = comms/admin chaos, Sanctuary = leads going stale, Superior ADUs = zero owner visibility, West Coast ADUs = digital presence (presence only, no lead-gen claim), ADU Builders California = missed calls from the job site (structured differently from Stallion). Every draft still carries all five pillars in one plain sentence, signs as Jen, keeps `[DEMO_LINE]`, and adds no new prospect facts.

**Not touched in attempt 2:** `01-sequence.md`, the three LinkedIn-first drafts (validator passed them; Better Place and Harmony stay flagged not to ride in one email batch unchanged), `directive.md`, `skills/cold-email-process.md`, `prospecting-rules.md`, all JSON data. No sends, no API calls, no commits.

---

## Changelog — attempt 3 (2026-06-11, voice rewrite to the Jen-approved template)

Jen rejected the validated batch's register ("used car salesman") and approved a canonical template (the Stallion email) the same day. This attempt rewrites everything sendable in that voice.

1. **The 5 email-ready drafts rewritten** to the template structure: found-you + one verified observation, Jen's story in two lines (20+ years, family glazing business, COVID took it, builds AI front offices), "What you'd get:" with all five pillars ending "You build. It runs the front office." (verb adapted per trade), and a reply CTA ("Worth a 15-minute look? ... No commitment either way."). Stallion = the template verbatim. Personalization facts re-verified against `prospects.json`; no new facts added.
2. **`[DEMO_LINE]` is gone.** No draft, sequence touch, or playbook rule references a demo phone number. The CTA everywhere is reply. The 3 LinkedIn-first drafts (ritz, better-place, harmony) and the blocked adu-builders-california draft got exactly one change each: the stump-it/demo-line closer replaced with the reply CTA. Their bodies otherwise stand as validated.
3. **`01-sequence.md` rewritten:** touch 1 = the template with personalization slots; touch 2 (day 3) = short, human, one new specific reason (speed-to-lead), reply CTA; touch 3 (day 5) = honest close, door open, one line on leads going cold while waiting, no fake deadline.
4. **`skills/cold-email-process.md` rewritten:** the canonical template is the playbook standard; voice section replaces the recognition-jolt/demo-line strategy; em-dash rule updated to "at most one per email, only for rhythm"; `youtube-cold-email-transcript.md` marked RETIRED as a style source (history only).
5. **Self-checks re-run** — see `03-validation.md` (attempt 3 section).

**Not touched in attempt 3:** `directive.md`, `prospecting-rules.md`, all JSON data, `source-material/` (the youtube transcript stays on disk as history). No sends, no API calls, no commits.
