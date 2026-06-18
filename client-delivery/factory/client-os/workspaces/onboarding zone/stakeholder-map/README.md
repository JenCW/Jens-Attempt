# Milestone workspace: `cdf.onboarding.stakeholder-map`

**Phase:** Onboarding (`onboarding`)

**Title:** Stakeholder map — decision makers, comms channel, approval path

**Hardening:** `planned`

**Artifact kind:** `flexible` — read [`../../../ARTIFACTS.md`](../../../ARTIFACTS.md).

**Default breadcrumb (`outputs` in manifest):** `hub/outputs/company/clients/{client_id}/onboarding/stakeholder-map.md`

## Where to work

+ **Implementation / skill slot:** `client-delivery/factory/workspaces/onboarding`
+ **Milestone registry (machine):** [`../../../milestones/manifest.json`](../../../milestones/manifest.json)

This folder is a **thin workspace shell** — **runner / eval / refine** (if any) live under the **implementation**
paths above, not duplicated here.

## Deterministic execution

**Proof required:** Decision makers, comms channel, and approval path captured.

**MCP call that marks this complete:**

```http
POST https://brandedflow.onrender.com/run
{
  "automation": "record-onboarding-milestone",
  "client_id": "<client_id>",
  "milestone": "stakeholder-map",
  "status": "complete",
  "artifact_path": "clients/{client_id}/..."
}
```

**Output location:** `hub/outputs/company/clients/{client_id}/onboarding/stakeholder-map.md`
