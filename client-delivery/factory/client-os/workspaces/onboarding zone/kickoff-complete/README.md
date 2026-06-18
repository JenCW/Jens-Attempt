# Milestone workspace: `cdf.onboarding.kickoff-complete`

**Phase:** Onboarding (`onboarding`)

**Title:** Kickoff held — calendar, agenda, outcomes captured

**Hardening:** `planned`

**Artifact kind:** `flexible` — read [`../../../ARTIFACTS.md`](../../../ARTIFACTS.md).

**Default breadcrumb (`outputs` in manifest):** `hub/outputs/company/clients/{client_id}/onboarding/kickoff-complete.md`

## Where to work

+ **Implementation / skill slot:** `client-delivery/factory/workspaces/onboarding`
+ **Milestone registry (machine):** [`../../../milestones/manifest.json`](../../../milestones/manifest.json)

This folder is a **thin workspace shell** — **runner / eval / refine** (if any) live under the **implementation**
paths above, not duplicated here.

## Deterministic execution

**Proof required:** Kickoff held with stakeholders. Agenda + outcomes captured.

**MCP call that marks this complete:**

```http
POST https://brandedflow.onrender.com/run
{
  "automation": "record-onboarding-milestone",
  "client_id": "<client_id>",
  "milestone": "kickoff-complete",
  "status": "complete",
  "artifact_path": "clients/{client_id}/..."
}
```

**Output location:** `hub/outputs/company/clients/{client_id}/onboarding/kickoff-complete.md`
