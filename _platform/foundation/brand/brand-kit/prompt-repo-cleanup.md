# Prompt — Clean the Repo of Stale Info & Align to the New Plan

*Drop this into a coding LLM/agent pointed at `brandedflow-v2`. It finds old/wrong information, removes or rewrites it, and aligns everything to the current plan. Use `brand-kit/company-one-pager.md` and `brand-kit/master-context-prompt.md` as the source of truth.*

> ⚠️ **Report-first. Never blind-delete.** Some "retired" names are still LIVE code (see FieldFlow warning). Produce a findings report with proposed changes, get Jen's OK, then apply in small commits.

---
========================== PASTE FROM HERE ==========================

You are cleaning stale, wrong, and contradictory information out of the `brandedflow-v2` repo and aligning it to the current plan. Truth source: `brand-kit/company-one-pager.md` + `brand-kit/master-context-prompt.md`. Work report-first — list findings and proposed edits before changing anything. Distinguish **marketing/positioning text** (safe to rewrite) from **code identifiers / service names / deploy configs** (do NOT rename without a migration).

### 1. Retired names — purge from docs/marketing/positioning text only
Search (case-insensitive) and rewrite/remove in prose, copy, docs, comments — NOT in code identifiers:
- "Field Flow" / "FieldFlow" / "fieldflow" — **CAUTION:** the `fieldflow-app`, `fieldflow-api`, and `_platform/n8n/fieldflow-*.json` are LIVE infrastructure. The *name* is retired for marketing; the *code/services/deploys are not*. Do NOT rename these identifiers — only remove "FieldFlow" from customer-facing/marketing copy and docs. Flag each for Jen; propose a migration plan separately if she wants the code renamed later.
- "Legacy Loop" — retired, remove/replace (historical references only).
- "SiteSignal" / "SiteSync" — retired product names, remove/replace.
- "Foundation tier" / "Elevate tier" — no tiers anymore. Also review the `client-delivery/factory/client-os/workspaces/elevate-optional/` folder — align to the new menu or flag for removal.
- "Lead Radar" — **internal only.** Keep internal; ensure it never appears in any client-facing or marketing surface.
- Old time-boxed **"pilot"** language — retired; we sell a real system on a real retainer, not a trial.
- "the CRM" as a standalone product name — it's a capability, not a product.

### 2. Old positioning to replace with the current plan
- **Old "5-pillar bundle" (one fixed bundle, no standalone pillars)** → replace with the current **à la carte menu**: foundation = **Chief of Staff + Comms**, plus Engines = **Lead Engine, Front Office, Website Engine, Marketing Engine, Quote Engine**, bundle = **The Full Build**. Sold one at a time OR bundled.
- **ICP:** lead with **owner-led trades/contractors, remodelers first** (then law/dental as vertical #2).
- **Positioning:** "Done-For-You AI Systems for Builders. Not another app to learn. We build them. We run them. You forget them." AI-forward where trust is borrowed/self-selected; reliability/accountability answer always rides right behind the AI claim.

### 3. Specific contradictions to FIX
- **CLAUDE.md says the product does NOT generate proposals / quote money.** This is now stale — there is a live `proposals-app` and a **Quote Engine** product. Update CLAUDE.md (and any "does NOT" list) to reflect the Quote Engine done the SAFE way: *we draft the proposal template around the job; the owner fills in the dollars and approves (owner always owns pricing); then we send, track every quote, and follow up.* Quoting money on a live call is still out — but quote drafting/tracking/follow-up is now IN.
- **Comms / receptionist "to be built" or "NOT_READY" framing** → the receptionist ("Marissa") is **built and in go-live audit** (Retell + Twilio + n8n, CIPA disclosure in place), gated on Jen's live test call. Update stale "not ready / to be built" language to "in go-live audit."
- **Dead service URLs** — scrub/redirect references to `sitesignal-api`, `fieldflow-api`, and the old `sales-agent-api.onrender.com` (dead). The live sales API is `sales-agent-api-usdl.onrender.com`.

### 4. Process
1. **Findings report first:** for each item, list the files + line refs, whether it's prose (safe) or code (needs care), and the proposed change. Group by section above.
2. Get Jen's approval on the report.
3. Apply in small commits (`fix/cleanup-<area>`), prose/docs first, code identifiers never (unless a separate migration is approved).
4. Re-run any affected build/tests. Confirm nothing live broke (especially anything FieldFlow-named).

### Verify before done
- No retired name appears in any customer-facing or marketing copy.
- CLAUDE.md "does NOT" list and product description match the current menu + Quote Engine + receptionist status.
- No live code identifier, service, or deploy was renamed without an approved migration.
- "Lead Radar" appears only in internal contexts.

========================== PASTE TO HERE ==========================
