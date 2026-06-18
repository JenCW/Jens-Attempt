# Milestone workspace: `cdf.onboarding.automation-rails`

**Phase:** Onboarding (`onboarding`)

**Title:** Automation rails — MCP/n8n/env verified for this client (no secrets in repo)

**Hardening:** `planned`

**Artifact kind:** `flexible` — read [`../../../ARTIFACTS.md`](../../../ARTIFACTS.md).

**Default breadcrumb (`outputs` in manifest):** `hub/outputs/company/clients/{client_id}/onboarding/automation-rails.md`

## Where to work

+ **Implementation / skill slot:** `client-delivery/factory/workspaces/onboarding`
+ **Milestone registry (machine):** [`../../../milestones/manifest.json`](../../../milestones/manifest.json)

This folder is a **thin workspace shell** — **runner / eval / refine** (if any) live under the **implementation**
paths above, not duplicated here.

## Deterministic execution

**Proof required:** MCP server + n8n env verified for this client. No secrets committed to the repo.

**MCP call that marks this complete:**

```http
POST https://brandedflow.onrender.com/run
{
  "automation": "record-onboarding-milestone",
  "client_id": "<client_id>",
  "milestone": "automation-rails",
  "status": "complete"
}
```

**Output location:** `hub/outputs/company/clients/{client_id}/onboarding/automation-rails.md`
