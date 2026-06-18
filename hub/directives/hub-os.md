# Directive: Hub — Jen's Operator Surface

**Status:** active
**Owner:** Jennifer Cortez-Walters
**Workspace:** `hub/`
**Inherits from:** `_platform/foundation/operating-contract.md`
**Scope:** The internal dashboard where Jen sees real system state — pipeline, client install progress, Field Flow activity, Legacy Loop sends, system health, recent BF-Signal signals, and every department agent's status — all in one place.

---

## Outcome

Jen opens Hub at `hub.brandedandflow.com` and sees the actual state of her business without having to open Airtable, check Render, or dig through email. branded+Flow's own pipeline is current. Every active client's install state is visible. Field Flow shows which subs confirmed and which didn't. Legacy Loop shows what's scheduled and what went out. System health shows whether the MCP server, BF-Signal, n8n, and the deployed APIs are running clean. Each department agent's writeback is surfaced. Any signal needing her eyes is surfaced — not buried. She does not chase data across tools.

---

## Inputs

Hub reads from the following sources:

- **Airtable master base** (`appYXzdeB0MUlwqFN`) — branded+Flow's own leads, pipeline stage, contact records, client status
- **Per-client workspace data** — install component state per builder (Brand Build, Contact Core, Field Flow, Legacy Loop, client portal), active milestones
- **BF-Signal API** (`https://bf-context-stream.onrender.com`) — recent memory writes, system signals, heartbeat
- **MCP server** (`https://brandedflow.onrender.com`) — tool execution status, recent runs
- **n8n** (`https://n8n-automation-r6iy.onrender.com`) — workflow run history, error counts
- **Department agent writebacks** — `hub/outputs/company/<dept>/status.json` for sales, marketing, finance, operations, administration
- **Neon PostgreSQL** — memory nodes, operational log

Hub reads. It does not own any of these sources. The sources are the truth; Hub is the window.

---

## Outputs

Hub produces a single visual surface for Jen. It has no external audience. It does not send emails, write to databases, or trigger workflows on its own.

What Jen sees:

- **Pipeline** — open builder leads (branded+Flow's pipeline) and their current stage
- **Clients** — active installs, component state per client, any flagged items
- **Department agents** — status from sales, marketing, finance, operations, administration writebacks
- **Field Flow** — sub confirmation status from the last 24–48 hours, missed confirmations
- **Legacy Loop** — upcoming scheduled sends, recent sends, any delivery failures
- **System Health** — MCP server status, BF-Signal heartbeat, n8n last-run summary, deployed-API health
- **Signals** — the most recent BF-Signal memory writes and any flagged lessons or decisions

Some panels include action buttons — approving a queued send, acknowledging a missed confirmation, kicking off an agent run. Those buttons route to the appropriate system. Hub surfaces the decision; the system does the work.

---

## Boundary conditions

**Reading and displaying data** — safe. No approval needed for read-only renders.

**Deploying Hub** — irreversible. Hub lives at `hub.brandedandflow.com` and deploys from the `hub/` directory via Netlify, git-linked to main. Any commit touching `hub/` pushed to main deploys live automatically. There is no preview gate between push and live. "Deploy Hub" = irreversible. Every push to main that touches `hub/` requires Jen's explicit yes.

**Changing Hub auth or access controls** — irreversible. Hub is single-tenant, gated for Jen's eyes only. Any change to auth logic, session handling, or access permissions requires Jen's explicit approval.

**Agent edits to `hub/` source files** — reversible locally, but a push is not. An agent may draft or edit Hub source files, but nothing touches main — and nothing deploys — without Jen's explicit yes per push. Local edits can be reviewed and discarded.

---

## Verification

Hub is working when:

- It renders without console errors or broken panels
- Pipeline data on Hub matches the Airtable master base (spot-check: same lead count, same stages)
- Active client install state on Hub matches the per-client workspace files
- BF-Signal signals panel shows at least one entry from the last 48 hours
- System health indicators reflect actual live status — not cached stale state
- Every department agent's status.json renders on the dashboard
- No panel shows a loading spinner indefinitely or a blank fallback where data should be

If any panel shows stale or empty data, the verification fails. The fix belongs in the data-fetch layer, not in hiding the empty state.

---

## Related skills

See `hub/skills/`.

---

## Learnings

*(Append edge cases and resolutions here as they occur.)*
