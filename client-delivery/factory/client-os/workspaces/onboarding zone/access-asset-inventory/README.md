# Milestone workspace: `cdf.onboarding.access-asset-inventory`

**Phase:** Onboarding (`onboarding`)

**Title:** Access & asset inventory — DNS, analytics, brand files, logins

**Hardening:** `planned`

**Artifact kind:** `flexible` — read [`../../../ARTIFACTS.md`](../../../ARTIFACTS.md).

**Default breadcrumb (`outputs` in manifest):** `hub/outputs/company/clients/{client_id}/onboarding/access-asset-inventory.md`

## Where to work

+ **Implementation / skill slot:** `client-delivery/factory/workspaces/onboarding`
+ **Milestone registry (machine):** [`../../../milestones/manifest.json`](../../../milestones/manifest.json)

This folder is a **thin workspace shell** — **runner / eval / refine** (if any) live under the **implementation**
paths above, not duplicated here.

## Deterministic execution

**Proof required:** DNS, analytics, brand files, and logins collected and stored in the client's intake folder.

**MCP call that marks this complete:**

```http
POST https://brandedflow.onrender.com/run
{
  "automation": "record-onboarding-milestone",
  "client_id": "<client_id>",
  "milestone": "access-asset-inventory",
  "status": "complete",
  "artifact_path": "clients/{client_id}/..."
}
```

**Output location:** `hub/outputs/company/clients/{client_id}/onboarding/access-asset-inventory.md`
