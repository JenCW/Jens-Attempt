# Milestone workspace: `cdf.onboarding.client-profile-foundation`

**Phase:** Onboarding (`onboarding`)

**Title:** Client profile + Airtable IDs in clients/{client_id}/

**Hardening:** `planned`

**Artifact kind:** `flexible` — read [`../../../ARTIFACTS.md`](../../../ARTIFACTS.md).

**Default breadcrumb (`outputs` in manifest):** `hub/outputs/company/clients/{client_id}/onboarding/client-profile-foundation.md`

## Where to work

+ **Implementation / skill slot:** `client-delivery/factory/workspaces/onboarding`
+ **Milestone registry (machine):** [`../../../milestones/manifest.json`](../../../milestones/manifest.json)

This folder is a **thin workspace shell** — **runner / eval / refine** (if any) live under the **implementation**
paths above, not duplicated here.

## Deterministic execution

**Proof required:** Airtable base ID + table IDs captured in `clients/{client_id}/client-profile.json`.

**MCP call that marks this complete:**

```http
POST https://brandedflow.onrender.com/run
{
  "automation": "record-onboarding-milestone",
  "client_id": "<client_id>",
  "milestone": "client-profile-foundation",
  "status": "complete"
}
```

**Output location:** `hub/outputs/company/clients/{client_id}/onboarding/client-profile-foundation.md`
