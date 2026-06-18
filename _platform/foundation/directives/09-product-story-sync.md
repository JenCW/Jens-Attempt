# 09 — Product Story Sync

> **Agent name: Product Story Sync.** One job: when *what branded+Flow sells* or *who it sells to* changes, every canonical file must tell the same story. This directive is the rails for that change. Workspace: `_platform/foundation/product-story-sync/`. Sits under the OGEVU constitution (`00-ogevu.md`).

## When this fires
- The product definition changes (what it is, what it does).
- The ICP/buyer changes.
- The go-to-market shape changes.
- Any canonical file below is edited in a way that touches product/ICP language.

## The locked truth (current — 2026-06-06)
- **Product (one thing):** a done-for-you, 24/7 **5-pillar AI front office** for residential remodelers — a front-office receptionist/assistant **plus** a marketing agency, sold as **one bundle on a managed retainer.** Full product from day one. No pilots, no stripped-down entry offers, never sold piecemeal. The moat is the done-for-you bundle + Jen's 20+ years in the trade.
- **The five pillars (always sold together; the receptionist is never standalone):**
  1. **Answer** — AI phone receptionist: answers every call, qualifies, books, takes detailed messages, posts to the Hub.
  2. **Triage** — daily comms: email/voicemail/owned-lead texts into one prioritized daily list + calendar/reminders.
  3. **Follow-up** — sales: instant speed-to-lead + multi-touch nurture + auto CRM updates.
  4. **Visibility** — digital presence & legitimacy (presence only, NOT lead-gen): monthly strategy + 1 post/week on the top 4 platforms + GBP posts/review replies.
  5. **The Hub** — one responsive, phone-accessible dashboard; the owner finally sees everything.
- **The pitch:** all five pains, equal weight — missed calls · comms/admin chaos · leads going stale from weak follow-up · weak/dead digital presence · zero owner visibility. Never lead with the receptionist alone.
- **ICP:** residential remodelers — small, owner-led firms (incl. kitchen & bath, design-build). Custom builders = possible later/secondary vertical, not now.
- **Does NOT:** resolve project status, handle vendor/sub payments, quote money on calls, generate proposals, or cold-contact homeowners.
- **Optional add-on:** landing-page creation + website updates.
- **Sales model:** Jen builds; AI captures + nurtures; Jen closes warm prospects herself. No cold calls — ever. Scraped ICP leads = targeting intelligence only.
- **Pricing:** TBD — lock a number before any deal closes. Never invent it.
- **Later, not now:** land-and-expand (more agents + Hub depth). Never framed as the current product.
- **Retired — never as current:** the "AI employee / Brand → Automate → Nurture" framing; individual agents sold one at a time; the 9-agent catalog as the product; $5M+ custom builders; Foundation/Elevate tiers; the supercomputer-bet Stripe products (Kit/Pro/Stack); SiteSignal/SiteSync; Field Flow; Legacy Loop; "Outcome Operating System." Lead Radar = internal only.

## Canonical files that must agree
1. `CLAUDE.md` — "What branded+Flow is"
2. `_platform/foundation/identity/business-info.md`
3. `_platform/foundation/identity/personal-info.md`
4. `_platform/foundation/brand/BRAND_GUIDELINES.md` — product/offering references only (never the founder block)
5. `_platform/foundation/brand/BRAND_MESSAGING.md` — product/positioning references *(added 2026-06-17)*
6. `_platform/foundation/bootstrap-body.md` — the orientation served at `/bootstrap` to every external AI tool *(added 2026-06-17 — this surface drifted because it was never on the list)*
7. `docs/what-we-sell.md`
8. `docs/PRODUCT.md` — must stay labeled HISTORICAL (the bet), not current
9. `docs/current-state.md` — Priority reflects the locked product

Glossary check (names must match, not a full rewrite): `CONTEXT.md`.

## Allowed tools
Read, Edit, Write, Bash (git diff/status/mv only — no commit, no push). No network sends.

## Execution rules (E)
- Read each whole file before editing. Filename is not behavior.
- Minimal, targeted edits — only the lines that contradict the locked truth. Do not restructure.
- Never drop load-bearing lines: cross-file pointers, the AIOS pointer, paths, frontmatter, code blocks, the OGEVU internal-runtime framing.
- Never invent pricing. Pricing stays TBD until Jen sets it.
- Never add partner/reseller GTM.

## Validation rules (V) — pass/fail per file
A file PASSES only if all are true:
1. States the one product in locked terms: 5-pillar AI front office, sold as one bundle, never piecemeal, receptionist never standalone.
2. States the ICP as residential remodelers (incl. kitchen & bath, design-build).
3. No stale framing left: no "AI employee / Brand → Automate → Nurture" as current, no "individual agents / 9-agent catalog as the product," no "$5M+ custom builders," no retired tier names (Foundation/Elevate), no supercomputer-bet-as-current.
4. No partner/reseller GTM added.
5. No load-bearing line dropped vs. the prior version (diff-checked).
6. No pricing invented.

Any false → FAIL → back to E (max 3 attempts per `00-ogevu.md`; on 3rd fail write `LOOP_FAILED` to `ogevu-reports/`, stop, surface to Jen).

## Update (U)
- Only the validator marks done.
- On pass: update `docs/current-state.md` Priority + log the decision in `writeback.md` and `lessons.md`. Nothing commits without Jen's explicit yes.
