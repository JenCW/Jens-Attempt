# Milestone workspace: `cdf.onboarding.handoff-research`

**Phase:** Onboarding (`onboarding`)

**Title:** Handoff — agreed research scope string + client_id for factory

**Hardening:** `planned`

**Artifact kind:** `flexible` — read [`../../../ARTIFACTS.md`](../../../ARTIFACTS.md).

**Default breadcrumb (`outputs` in manifest):** `hub/outputs/company/clients/{client_id}/onboarding/handoff-research.md`

## Where to work

+ **Implementation / skill slot:** `client-delivery/factory/workspaces/onboarding`
+ **Milestone registry (machine):** [`../../../milestones/manifest.json`](../../../milestones/manifest.json)

This folder is a **thin workspace shell** — **runner / eval / refine** (if any) live under the **implementation**
paths above, not duplicated here.

## Deterministic execution

**Proof required:** Research scope string agreed with client; handoff artifact written to `clients/{client_id}/07_delivery/onboarding-handoff.json` (written only by the handoff MCP).

**MCP call that marks this complete** (only this MCP may complete this milestone — refuses unless every intake milestone + `kickoff-complete` are done and no blockers are open):

```http
POST https://brandedflow.onrender.com/run
{
  "automation": "handoff-onboarding-to-research",
  "client_id": "<client_id>",
  "research_scope": "one-line scope agreed with client"
}
```

**Output location:** `hub/outputs/company/clients/{client_id}/onboarding/handoff-research.md`
