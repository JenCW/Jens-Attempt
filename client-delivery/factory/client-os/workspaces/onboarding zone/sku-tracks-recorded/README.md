# Milestone workspace: `cdf.onboarding.sku-tracks-recorded`

**Phase:** Onboarding (`onboarding`)

**Title:** SKU / tracks purchased recorded in profile + directive alignment

**Hardening:** `planned`

**Artifact kind:** `flexible` — read [`../../../ARTIFACTS.md`](../../../ARTIFACTS.md).

**Default breadcrumb (`outputs` in manifest):** `hub/outputs/company/clients/{client_id}/onboarding/sku-tracks-recorded.md`

## Where to work

+ **Implementation / skill slot:** `client-delivery/factory/workspaces/onboarding`
+ **Milestone registry (machine):** [`../../../milestones/manifest.json`](../../../milestones/manifest.json)

This folder is a **thin workspace shell** — **runner / eval / refine** (if any) live under the **implementation**
paths above, not duplicated here.

## Deterministic execution

**Proof required:** `purchased_tracks` array set on the client profile and matches the directives (Foundation / Elevate / any add-ons).

**MCP call that marks this complete:**

```http
POST https://brandedflow.onrender.com/run
{
  "automation": "record-onboarding-milestone",
  "client_id": "<client_id>",
  "milestone": "sku-tracks-recorded",
  "status": "complete"
}
```

**Output location:** `hub/outputs/company/clients/{client_id}/onboarding/sku-tracks-recorded.md`
