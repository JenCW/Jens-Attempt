# fix-spec 1 — call→Hub/Airtable pipeline

Date: 2026-06-11
Parent: `2026-06-11-receptionist-go-live-design.md` (fix-spec 1 of the stack)
Workspace: `business-os/comms` · Status: approved scope (Jen: "whatever you recommend")

## Diagnosis (verified live tonight)

| Leg | State | Evidence |
|---|---|---|
| Retell → MCP webhook | Configured | webhook_url present on BOTH bound versions (v58 inbound, v29 outbound); delivery unprovable for past calls (Render log retention = same-day) — Jen's live call is the proof |
| MCP handler | WORKS | synthetic `call_analyzed` POST → 200 accepted |
| MCP → Hub task | WORKS | TEST task landed in live Hub (`retell_call` source) |
| MCP → Airtable upsert | **BROKEN — never worked** | crashes `Cannot find module './converters/dental'` (Render log 23:31Z) |
| n8n End-of-Call workflow | Red herring | MCP handler bypasses n8n by design; zero executions is expected; repo workflow JSONs are stale exports |

Root cause: `_platform/mcps/dual-write-lead-to-airtable.js` top-level-requires `./converters/dental` and `./converters/legal` — files that don't exist (`converters/` holds only `base.js`, `mortgage.js`). Dental/legal are retired pre-pivot verticals. The lazy `require('./dual-write-lead-to-airtable')` inside `upsert-lead-from-retell-call.js` throws on every call, killing the CRM write.

## The change (exact mutation, per directive)

1. `_platform/mcps/dual-write-lead-to-airtable.js`: delete the two missing requires (lines 19–20) and their registry entries (lines 26–27); update the line-85 example string to drop "dental-bunny". No other logic touched.
2. Delete the two TEST Hub tasks created during diagnosis (ids: the `retell_call` TEST diagnostic + `fixspec1-diagnostic` probe `e1d7b627-c734-4306-bdb8-1fbffd4040c3`).
3. Deploy: MCP server redeploy on Render — **needs Jen's explicit yes** (production deploy). Until then the fix is committed but not live.

## Acceptance (per parent spec — Jen tests live)

After deploy, Jen calls +19495065900, leaves a message; pass = call appears as a Hub task AND a lead row lands in the Airtable master base with the call summary. (This single call also proves Retell→webhook delivery end-to-end.)

## Out of scope

- CIPA greeting, publish/re-bind v58/v29 drift, v29 webhook_url leading whitespace → fix-spec 2.
- Consent flag + speed-to-lead trigger → fix-spec 3.
- Hub API `comms` dept registration → fix-spec 4.
