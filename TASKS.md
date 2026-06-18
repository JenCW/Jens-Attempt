# Task Tracker — Jen / branded+Flow

## [2026-06-06] — Repo swept to 5-pillar truth (no pilot)
- **Asked:** Kill the pilot everywhere, fix the receptionist-only/5-pillar conflict "causing a ruckus," correct outreach boundaries (only cold calls off-limits; self-promo + AI@50 videos approved).
- **Did:** Rewrote `CLAUDE.md` (product, pitch, sales model, client setup flow + compliance gates), `_platform/foundation/identity/business-info.md`, `README.md` (tagline, ICP, Products), `CONTEXT.md` (product catalog, receptionist entry, ICP). Sales model now: Jen closes warm prospects herself.
- **How:** Grep-swept the repo for stale framing; edited the 4 canonical files; verified clean with a second grep. Historical files (launch posts, viability prompt, transcripts) intentionally untouched.
- **Status:** Done
- **Roadblocks/Lessons:** Old "no broadcast self-promotion" boundary was over-broad — corrected in persistent memory so it never resurfaces.
- **Follow-up needed:** No
- **Notes:** Saved to assistant memory: no-pilot, corrected boundaries, repo update.

## [2026-06-06] — Product + ICP block for ChatGPT
- **Asked:** Canonical product/ICP description Jen can drop into ChatGPT.
- **Did:** Created `brandedFlow_Product_ICP_for_ChatGPT.md` (repo root) — product, 5 pillars, pitch, ICP, GTM rules, business model (NOT a SaaS — done-for-you managed service), compliance answer.
- **How:** Built from the corrected canonical framing; updated twice (business model + compliance) — single file, no superseded copies.
- **Status:** Awaiting Jen — paste into ChatGPT
- **Roadblocks/Lessons:** "SaaS by function" header confused product framing — renamed; both files now state explicitly that branded+Flow is not a SaaS.
- **Follow-up needed:** Yes — 2026-06-08
- **Notes:** If an older version was already pasted into ChatGPT, replace it with this one.

## [2026-06-06] — Locked tech stack file
- **Asked:** A file showing the locked tech stack.
- **Did:** Created `docs/tech-stack.md` — owned components, hosting/infra, third-party tools (locked), internal-only prospecting tools, open decision #9 (Neon/Airtable/Attio split) clearly marked NOT locked, compliance hooks.
- **How:** Verified against repo README § Stack + CLAUDE.md § Live services (repo wins over memory files).
- **Status:** Done
- **Roadblocks/Lessons:** none
- **Follow-up needed:** No
- **Notes:** Update when #9 closes.

## [2026-06-06] — Compliance question answered
- **Asked:** "Are there specific compliance requirements?" (GDPR/HIPAA/SOC 2/None/Other) — from ChatGPT setup.
- **Did:** Answer = E. Other: CIPA (call consent + AI disclosure), TCPA + A2P 10DLC (SMS), MSA terms. Not GDPR/HIPAA/SOC 2. Copy-paste blurb delivered + added to the ChatGPT file.
- **How:** From validated repo compliance notes; flagged not-legal-advice, counsel confirms.
- **Status:** Done
- **Roadblocks/Lessons:** none
- **Follow-up needed:** No
- **Notes:** —

## [2026-06-06] — Session wrap + git commit/push
- **Asked:** Run /jen-flow:wrap, commit and push the repo.
- **Did:** Committed ONLY this session's files; pushed to origin/main. Flagged ~70 pre-existing uncommitted files from earlier Claude Code work (marketing-site rework, deleted admin/operations depts) — NOT committed, needs Jen's go (push could trigger live site deploy).
- **How:** git add (named files only) → commit → push via sandbox shell.
- **Status:** Done (see Notes for the open decision)
- **Roadblocks/Lessons:** Never blanket-commit a dirty tree — deploy-wired repos can publish unreviewed work.
- **Follow-up needed:** Yes — 2026-06-08 (decide on the uncommitted Claude Code work)
- **Notes:** —

## [2026-06-06] — Daily Intel system built + OAuth crisis resolved + dashboards (Cowork session)
- **Asked:** Build daily intelligence system, competitor research, task dashboard; later: fix broken n8n, reconnect Gmail; reconstruct all sessions + commit/push/wrap.
- **Did:** (1) Airtable "branded+Flow Mission Control" base: Tasks log, 34-competitor table (remodeler OS + sales system, verified June 2026 pricing), 36-entry X watchlist, NEW "Work Tasks" table = Jen's to-do dashboard. (2) Daily 9:05am intel briefing: Apify X scan (~5¢/day, no $200/mo X API) → competitor/market news → email via n8n workflow "Daily Briefing Email Sender". (3) Root-caused ALL dead Google credentials: OAuth client had been DELETED in Google Cloud; Jen rebuilt client (project brandedflow-e9aad), published consent screen, rotated secret, updated Render env vars; pipeline verified end-to-end into inbox. (4) Fixed local n8n (Python 3.14 distutils issue → setuptools; now stable 2.23.4). (5) Verified via Netlify API: www.brandedandflow.com production deploy is from MAY 25 — the June 6 five-pillar rewrite is NOT live; site deploys via CLI (deploy_source: api), so git pushes cannot auto-publish.
- **Status:** Done
- **Roadblocks/Lessons:** Deleted OAuth client kills every token under it — rebuild + publish consent screen is the fix, daily runs keep tokens warm. Netlify deploy_source tells you whether pushes are deploy-safe.
- **Follow-up needed:** Yes — 2026-06-08 (cold-email refresh + send; site deploy decision)
- **Notes:** Key market finding: NO competitor combines call answering + lead chase + marketing + bookkeeping; pricing white space $300-700/mo; Hatch/Yelp churn = poaching window.
