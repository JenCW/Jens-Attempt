# Offering Reframe — Audit + Update Plan

**Date:** 2026-05-25
**Branch:** `feat/hub-shell-foundation`
**Session:** `supercomputer-50k-launch-2026-05-25` (audit thread)
**Owner:** Jen Cortez-Walters
**Status:** plan locked, ready to execute

---

## What changed

### Old offering shape (still in canonical docs as of 2026-05-25)

- 4 modules: Brand Build, Contact Core, Field Flow, Legacy Loop
- 2 tiers: Foundation, Elevate
- ICP: $5M+ SoCal custom home builders
- Internal-only add-on: Lead Radar

### New offering shape (per Jen, 2026-05-25)

- **Sold as individual agents** — each one a "step in the door" entry point
- **The hub bundles with every agent purchase**
- **Named agents in the offering:**
  - The business-os agents (marketing, sales, finance, operations, administration) — each sold individually
  - AI receptionist agent (Retell)
  - AI chatbot
  - Chief of staff agent = the hub (they're one and the same)
  - Website monitoring agent
  - CRM lives inside `sales-agent-api` (not a separate product)
- **Brand Build pieces** (market research, website, SEO/analytics) — kept, possibly as Elevate options
- **Contact Core** — kept as a named piece
- **Field Flow** — RETIRED
- **Legacy Loop** — RETIRED
- **Lead Radar** — stays internal-only
- **ICP:** SMBs in home-building (single ICP). PI law firm material stays as campaign experiment only, NOT codified.
- **Pricing:** placeholder pending Jen's market research

---

## Audit inventory (snapshot 2026-05-25)

Files discovered across 4 parallel read-only sweeps. Format: `file:line` — short quote — flag.

### Brand / identity / canonical docs (8 files — highest leverage, do FIRST)

- `_platform/foundation/identity/business-info.md` § "The System (One Flywheel)" — names all 4 modules + Foundation/Elevate + $5M+ SoCal ICP
- `_platform/foundation/bootstrap-body.md` (~line 40-50) — "Brand Build + Contact Core + Field Flow + Legacy Loop + client portal — all stitched together"
- `_platform/foundation/operating-contract.md` — mirrors bootstrap-body (auto-syncs via pre-commit hook — do NOT edit directly)
- `_platform/foundation/brand/BRAND_GUIDELINES.md` § 10 "Product Module Names" — lists all 4 + deprecated names (SiteSignal, SiteSync, "the CRM", referral program)
- `CLAUDE.md` (root) — "Product Module Names" block under Hard Rules
- `_platform/foundation/directives/04-client-delivery-factory.md` — six components incl. 4 modules
- `_platform/foundation/directives/05-workspaces.md` — references "product tier (Foundation or Elevate)"
- `_platform/foundation/retell-snapshots/marissa-llm-pre-sarah-2026-05-25T18-01-25Z.json` — SERVICES list with 4 modules + tier mismatch ("Standard" instead of "Foundation")

### Marketing site (6 files)

- `business-os/marketing/directive.md:25` — "Foundation ($12,500 install + $2,500/mo) and Elevate ($14,500 install + $4,500/mo). Brand Build, Contact Core, Field Flow, Legacy Loop"
- `business-os/marketing/marketing-site/PRODUCT.md:11-23, 28-29, 129-131` — "$5M+" ICP + "4 modules of the flywheel" positioning
- `business-os/marketing/marketing-site/app/layout.tsx:31-32, 45-46` — metadata + nav copy: "custom home builders — brand, website, Contact Core, and automation"
- `business-os/marketing/marketing-site/app/services/page.tsx:12-13, 28-109, 135-138, 164-199` — full 4-module breakdown hardcoded with deliverables + $5M+ ICP
- `business-os/marketing/marketing-site/app/pricing/page.tsx:10-11, 81, 83` — "Standard / Elevate" tiers + "$5M+" + banned word "leverage"
- `business-os/marketing/responsibilities.md` — Lead Radar + Legacy Loop references

### Sales surface (4 files + in-flight campaign material)

- `business-os/sales/CONTEXT.md:9` — "SoCal custom home builders, $5M+ projects"
- `business-os/sales/sales-agent-api/index.js:120-134` — ICP default: "Custom home builders delivering $5M+ projects in Southern California"
- `business-os/sales/source-material/2026-05-25-cold-email-sequence-hire-ai-employee.md:3, 82` — SoCal $5M+ campaign + "Full Foundation $12,500 install"
- `business-os/sales/source-material/2026-05-25-LAUNCH-claude-runs-my-business.md:~180` — Foundation $12,500 reference
- `business-os/sales/source-material/supercomputer-page/sarah-builders-DEMO_SYSTEM_PROMPT.txt` — Sarah's prompt still describes 4 modules + SoCal $5M+ ICP

### Hub UI (3 files)

- `hub/app/src/data/dashboard-mock.ts:200-205, 7, 74, 35, 61, 100, 138, 157` — 4-module cards + "Foundation package · $87k" + "CRM" stale enum
- `hub/app/src/components/ClientUpdates.tsx` — lifecycle enum with module color mapping ("CRM" as old code name)
- `hub/app/src/pages/Offerings.tsx:10` — "Foundation pricing · Elevate pricing · options" placeholder

### Factory + client-delivery (~8 directive files + 6 code-identifier folders)

- `client-delivery/factory/CONTEXT.md` — fieldflow/, nurture/, Foundation/Elevate, elevate-optional/
- `client-delivery/factory/milestones/manifest.json` — "Field Flow" + "Elevate / optional packages" titles
- `client-delivery/factory/client-os/workspaces/onboarding zone/directives/setup-client-onboarding.md` — extensive 4-module references + Foundation/Elevate/add-ons
- `client-delivery/factory/client-os/workspaces/portal/directive.md` — 4 modules + Elevate features
- `client-delivery/factory/client-os/workspaces/systems-zone/fieldflow/directive.md` — folder + title
- `client-delivery/factory/client-os/workspaces/elevate-optional/lead-radar/README.md` — folder + title
- **Code-identifier folders (DO NOT rename without Jen approval):** `brand-build/`, `contact-core/`, `fieldflow/`, `elevate-optional/`, `legacy-loop/`, `lead-radar/`

### Legacy junk (5 files in `hub/outputs/company/`)

- `hub/outputs/company/portal/ia-spec.md` — "SiteSignal notes feed (filtered for this client)"
- `hub/outputs/company/fieldflow/basic-spec.md` — "## Package: SiteSignal Basic"
- `hub/outputs/company/onboarding/sku-tracks-recorded.md` — "SiteSignal Basic"
- `hub/outputs/company/onboarding/commercial-lock.md` — "Package: branded+Flow Core + SiteSignal Basic + Elevate (Lead Radar)"
- `hub/outputs/company/fieldflow/elevate.md` — "# SiteSignal Elevate Add-Ons"

### Supercomputer-page landing (already mostly new framing)

- Landing copy uses 12-capability grid + 7-step webflow + Kit/Pro/Stack pricing — **stays as-is** (it's the public bet artifact)
- Sarah's system prompts (above in Sales) need update

---

## Update plan — 7 phases in dependency order

> Each phase = one or more discrete tasks. Each task is self-contained enough for a fresh subagent to execute without reading the whole repo.
>
> **Voice check (every task):** plain speak (Rule 02), scope discipline (Rule 01), no banned words (elevate, unlock, seamless, bespoke, transform, leverage, ecosystem, cutting-edge, tailored solutions, empower). Lead with what the company actually does, in everyday English.

---

### Phase 1 — Canonical docs (UPSTREAM — must go first)

**Why first:** these files are the source of truth for what branded+Flow IS. Every downstream surface (marketing agent, sales agent, hub UI, factory templates) reads from them. Update these and downstream regenerates against the new shape on the next agent run.

#### Task 1.1 — `_platform/foundation/identity/business-info.md`

- **Scope:** rewrite "Organization Overview" + "The System (One Flywheel)" + "Internal tooling" + "Key Context" sections
- **Old shape to remove:** 4-module flywheel, Foundation/Elevate tier names, "$5M+ SoCal custom home builders" ICP, "AIOS" only-internal positioning (keep AIOS internal-only callout but reframe what gets sold)
- **New shape to write:**
  - Branded+Flow sells individual AI agents to SMBs in home-building
  - Every agent purchase includes the hub (the chief-of-staff operator dashboard)
  - Named agents available: marketing, sales, finance, operations, administration, AI receptionist, AI chatbot, website monitoring, chief of staff (= hub)
  - Brand Build pieces (market research + website + SEO) available as Elevate-style add-ons
  - Contact Core kept as a named piece; CRM functionality runs inside sales-agent-api
  - Field Flow + Legacy Loop retired
  - Lead Radar stays internal-only (not sold)
  - ICP: SMBs in home-building
  - Pricing: placeholder pending market research
- **Verification:**
  - No mention of Field Flow, Legacy Loop as products
  - No "$5M+" or "Southern California" or "SoCal" as ICP qualifier
  - No "Foundation" or "Elevate" as named tiers (use "pricing TBD" placeholder)
  - Plain speak, no banned words

#### Task 1.2 — `_platform/foundation/bootstrap-body.md`

- **Scope:** the product definition section (~line 40-50)
- **Same old → new shape as 1.1**
- **Reminder:** `operating-contract.md` auto-syncs from this file via pre-commit hook — do NOT edit operating-contract.md directly
- **Verification:** same as 1.1 + confirm operating-contract.md regenerates correctly on next commit

#### Task 1.3 — `_platform/foundation/brand/BRAND_GUIDELINES.md` § 10

- **Scope:** "Product Module Names" section
- **Updates:**
  - Move Field Flow + Legacy Loop to deprecated list (alongside SiteSignal, SiteSync, "the CRM", "the referral program", "branded+Flow core")
  - Keep Brand Build (with note: now offered as Elevate-style pieces, not standalone module)
  - Keep Contact Core
  - Add new canonical names: AI receptionist, AI chatbot, chief of staff (= hub), website monitoring, marketing agent, sales agent, finance agent, operations agent, administration agent
  - Note: Lead Radar stays internal-only (already correctly marked)
- **Verification:** every product name a client could see has a single canonical name. Deprecated list has reasons.

#### Task 1.4 — `CLAUDE.md` (root) — "Product Module Names" block

- **Scope:** the "Product Module Names (Internal — use these exact names, always)" block
- **Updates:** match Task 1.3 exactly — same canonical names + same deprecated list
- **Verification:** matches BRAND_GUIDELINES.md § 10 word-for-word on names

#### Task 1.5 — `_platform/foundation/directives/04-client-delivery-factory.md`

- **Scope:** component list (currently lists Intake, Brand Build, Contact Core, Field Flow, Legacy Loop, client portal)
- **Updates:** replace with new component list per Jen's new shape. Note which old components retire vs. live on inside other agents.
- **Verification:** every install component listed matches a named agent or a kept piece (Brand Build sub-items, Contact Core)

#### Task 1.6 — `_platform/foundation/directives/05-workspaces.md`

- **Scope:** tier references (currently uses "Foundation or Elevate")
- **Updates:** replace tier references with placeholder language pending Jen's pricing market research
- **Verification:** no Foundation/Elevate tier names appear

---

### Phase 2 — Marketing surface

**Why next:** marketing agent reads `business-os/marketing/directive.md` as canonical for what to write. After Phase 1 updates the underlying docs, this phase makes the marketing agent + the live marketing site consistent.

#### Task 2.1 — `business-os/marketing/directive.md:25`

- **Scope:** the canonical positioning line currently reading "Foundation ($12,500 install + $2,500/mo) and Elevate ($14,500 install + $4,500/mo). Brand Build, Contact Core, Field Flow, Legacy Loop"
- **Updates:** rewrite to match Phase 1 shape — individual agents + hub bundled + ICP = SMBs in home-building + pricing placeholder
- **Verification:** no stale tier or module names

#### Task 2.2 — `business-os/marketing/marketing-site/app/services/page.tsx`

- **Scope:** full page rewrite — currently hardcodes all 4 modules (01-04) with deliverables and a "Four zones engineered as one operating system" intro
- **Updates:** replace with agent-first structure — each named agent gets its own section describing what it does. Brand Build pieces as Elevate-style add-on section. Contact Core gets its own section. No Field Flow / Legacy Loop.
- **Verification:** page renders cleanly, no module names from old list, ICP scrubbed, no banned words

#### Task 2.3 — `business-os/marketing/marketing-site/app/pricing/page.tsx`

- **Scope:** lines 10-11, 81, 83 (and full page for ICP scrub + banned word "leverage")
- **Updates:**
  - Replace "Standard / Elevate" tiers with placeholder language ("pricing coming soon" or per-agent pricing TBD)
  - Remove "$5M+" ICP reference
  - Replace "Builders ready to leverage automation" with plain English alternative
- **Verification:** no Standard/Foundation/Elevate tier names, no $5M+ qualifier, no "leverage"

#### Task 2.4 — `business-os/marketing/marketing-site/app/layout.tsx:31-32, 45-46`

- **Scope:** metadata description + nav copy
- **Updates:** strip "Contact Core, and automation" framing; align to new agent-first shape
- **Verification:** metadata reflects new positioning; no stale module names visible in browser tab or social cards

#### Task 2.5 — `business-os/marketing/marketing-site/PRODUCT.md`

- **Scope:** lines 11-23, 28-29, 129-131 (ICP qualifier + 4-module flywheel framing)
- **Updates:** rewrite to match Phase 1 shape
- **Verification:** no $5M+ ICP, no 4-module flywheel references

#### Task 2.6 — `business-os/marketing/responsibilities.md`

- **Scope:** Lead Radar (internal — fine if marked internal) + Legacy Loop references
- **Updates:** remove Legacy Loop references; confirm Lead Radar is correctly marked internal-only
- **Verification:** no client-facing Lead Radar references; no Legacy Loop as product

---

### Phase 3 — Sales surface

#### Task 3.1 — `business-os/sales/CONTEXT.md:9`

- **Scope:** ICP line ("SoCal custom home builders, $5M+ projects")
- **Updates:** replace with "SMBs in home-building"
- **Verification:** ICP matches Phase 1 canonical

#### Task 3.2 — `business-os/sales/sales-agent-api/index.js:120-134`

- **Scope:** ICP default in code (currently "Custom home builders delivering $5M+ projects in Southern California")
- **Updates:** broaden ICP to "SMBs in home-building"
- **Verification:** sales agent generates qualification prompts against the new ICP

#### Task 3.3 — `business-os/sales/source-material/2026-05-25-cold-email-sequence-hire-ai-employee.md`

- **Scope:** line 3 (campaign target) + line 82 (Foundation $12,500 upsell)
- **Updates:** decision needed — is this campaign artifact (snapshot of what was sent) or live template? If artifact: leave + add a header note "snapshot of 2026-05-25 campaign, ICP and pricing reflect that day." If live template: update to new ICP + pricing placeholder.
- **Verification:** clear which it is

#### Task 3.4 — `business-os/sales/source-material/2026-05-25-LAUNCH-claude-runs-my-business.md`

- **Scope:** Foundation $12,500 reference
- **Updates:** same artifact-vs-template decision as 3.3
- **Verification:** same as 3.3

#### Task 3.5 — `business-os/sales/source-material/supercomputer-page/sarah-builders-DEMO_SYSTEM_PROMPT.txt`

- **Scope:** Sarah's system prompt — currently describes 4 modules + SoCal $5M+ ICP
- **Updates:** rewrite SERVICES + ICP sections to match Phase 1 shape. Sarah introduces individual agents + hub-bundled + SMBs in home-building.
- **Verification:** Sarah's responses in production reflect the new shape (smoke-test by hitting the Ask-Claude widget on the landing page)

---

### Phase 4 — Hub UI

#### Task 4.1 — `hub/app/src/data/dashboard-mock.ts`

- **Scope:** lines 200-205 (4 module cards), line 7 (lifecycle stages array), line 74 (Foundation $87k), lines 35/61/100/138/157 (mock feed items naming Field Flow / Legacy Loop)
- **Updates:**
  - Replace 4 module cards with new agent cards (one per named agent in offering)
  - Update lifecycle stages array — replace "CRM" with "Contact Core", remove "Field Flow" + "Legacy Loop"
  - Update mock feed items to reference new agents
- **Verification:** dashboard renders with new card grid; lifecycle filter works; no console errors

#### Task 4.2 — `hub/app/src/components/ClientUpdates.tsx`

- **Scope:** lifecycle enum + module color mapping
- **Updates:** match Task 4.1 enum + add colors for new agents
- **Verification:** ClientUpdates component renders new lifecycle stages with correct colors

#### Task 4.3 — `hub/app/src/pages/Offerings.tsx:10`

- **Scope:** placeholder text ("Foundation pricing · Elevate pricing · options · package comparison · what's included · margins")
- **Updates:** replace placeholder with new offering shape (agent grid + hub-bundled + pricing TBD)
- **Verification:** Offerings page placeholder reflects new shape

---

### Phase 5 — Factory + client-delivery

**Note:** code-identifier folder renames (`brand-build/`, `fieldflow/`, `legacy-loop/`, etc.) require Jen's explicit yes per Rule 03. **Recommended approach:** keep folder names as code identifiers, update the descriptive copy INSIDE the folders, add a top-level deprecation note where modules retire.

#### Task 5.1 — `client-delivery/factory/CONTEXT.md`

- **Scope:** module descriptions + Foundation/Elevate tier references
- **Updates:** align to new offering shape; mark Field Flow + Legacy Loop folders as deprecated install components (still present for any legacy clients, not used in new installs)
- **Verification:** new client install would use the new shape; no live tier name references

#### Task 5.2 — `client-delivery/factory/milestones/manifest.json`

- **Scope:** "Field Flow" + "Elevate / optional packages" titles
- **Updates:** retire Field Flow milestone (or move to legacy); rename "Elevate / optional packages" to whatever the new add-on framing is (Brand Build pieces, etc.)
- **Verification:** milestone manifest reflects new install flow

#### Task 5.3 — `client-delivery/factory/client-os/workspaces/onboarding zone/directives/setup-client-onboarding.md`

- **Scope:** install component flow currently citing all 4 modules + Foundation/Elevate
- **Updates:** rewrite for new install flow — per-agent install + hub-bundled + Brand Build pieces as opt-in add-ons
- **Verification:** directive describes the install Jen would actually run for a new SMB-in-home-building client

#### Task 5.4 — `client-delivery/factory/client-os/workspaces/portal/directive.md`

- **Scope:** 4-module references + "For Elevate clients" feature gating
- **Updates:** update feature gating to new tier/add-on shape (or remove gating if it's all-included now)
- **Verification:** portal directive matches new client install reality

#### Task 5.5 — `client-delivery/factory/client-os/workspaces/systems-zone/fieldflow/directive.md` + `elevate-optional/legacy-loop/README.md`

- **Scope:** retire-notice for Field Flow and Legacy Loop directive content
- **Updates:** add deprecation header to each — "This module retired 2026-05-25. Folder kept for legacy client installs. Not used in new installs."
- **Verification:** folder still on disk, but copy makes clear it's not active

---

### Phase 6 — Legacy junk cleanup (fast wins)

#### Task 6.1 — Delete or rename 5 files in `hub/outputs/company/`

- `hub/outputs/company/portal/ia-spec.md` — "SiteSignal notes feed (filtered for this client)"
- `hub/outputs/company/fieldflow/basic-spec.md` — "## Package: SiteSignal Basic"
- `hub/outputs/company/onboarding/sku-tracks-recorded.md` — "SiteSignal Basic"
- `hub/outputs/company/onboarding/commercial-lock.md` — "Package: branded+Flow Core + SiteSignal Basic + Elevate (Lead Radar)"
- `hub/outputs/company/fieldflow/elevate.md` — "# SiteSignal Elevate Add-Ons"

- **Updates:** decide per-file: delete (if obsolete) or rename to current canonical names. Jen call.
- **Verification:** no "SiteSignal" or "branded+Flow Core" left anywhere in hub/outputs/
- **Approval gate:** deletes need Jen's yes per Rule 03

---

### Phase 7 — Retell snapshots

#### Task 7.1 — `_platform/foundation/retell-snapshots/marissa-llm-pre-sarah-2026-05-25T18-01-25Z.json`

- **Scope:** SERVICES list (4 modules) + PRICING tier name mismatch ("Standard" instead of "Foundation")
- **Decision needed:** is this snapshot archival (skip — historical record) or live LLM config (update)?
- **If live:** rewrite SERVICES to new agent list + fix tier names per Phase 1 shape
- **If archival:** add header comment noting "snapshot 2026-05-25 — modules and pricing reflect that day, not current offering" and skip
- **Verification:** Jen confirms which it is before any changes

---

## What's NOT in this plan (scope discipline)

- **New pricing tier names** — placeholder only. Jen will fill in after market research.
- **Folder/code-identifier renames** (`brand-build/`, `fieldflow/`, `legacy-loop/`, `elevate-optional/`, `lead-radar/`) — requires explicit Jen approval per Rule 03. Default: keep folders, update copy, add deprecation notes.
- **PI law firm campaign material** — stays as-is per Jen (non-canonical experiment lane).
- **New website monitoring agent CODE** — Jen named it but the actual agent may not exist yet. Plan only references it in copy where applicable. Building the agent itself is a separate workstream.
- **New AI chatbot CODE** — same as website monitoring. Plan references it in copy; build is separate.
- **Marketing-site `$5M+` subpage scrub for non-services pages** — handled in parallel `marketing-site-reposition` thread per `docs/current-state.md`. This plan touches services + pricing + layout + PRODUCT.md; the parallel thread owns the about/pages/the-flywheel/me etc.
- **Supercomputer-page landing copy itself** — stays as the bet artifact. Only the Sarah system prompt updates.

---

## Execution ground rules

- **Every phase:** voice check (plain speak, no banned words, scope discipline).
- **Every commit:** passes through the precommit quality gate per Rule 10.
- **Approval gates:**
  - Phase 5 folder renames → Jen explicit yes per Rule 03
  - Phase 6 deletes → Jen explicit yes per Rule 03
  - Phase 7 archival vs live decision → Jen confirms
- **Self-anneal:** if a phase reveals a directive that contradicts the new offering shape, update the directive as part of the phase (per Rule 03 exception: self-anneal directive updates land automatically).
- **Verification on every "done":** show test/build output, no claims without evidence (Rule 09).
