# Milestone workspace: `cdf.onboarding.research-questionnaire`

**Phase:** Onboarding (`onboarding`)

**Title:** Research questionnaire — builder's story, differentiator inputs, ideal client captured

**Hardening:** `planned`

**Artifact kind:** `machine_json` — stored at `clients/{client_id}/02_intake/questionnaire.json`.

**Default breadcrumb (`outputs` in manifest):** `hub/outputs/company/clients/{client_id}/onboarding/research-questionnaire.md`

## Where to work

+ **Implementation / skill slot:** `client-delivery/factory/workspaces/onboarding`
+ **Milestone registry (machine):** [`../../../milestones/manifest.json`](../../../milestones/manifest.json)

## Runtime

The questionnaire is served by the hub (Vite/React) and persisted via MCP `submit-client-questionnaire`. The MCP writes `clients/{client_id}/02_intake/questionnaire.json` and marks this milestone `complete`.

Question schema (machine-readable, consumed by form + MCP): `clients/_template/questionnaire-schema.json`.

This folder is a **thin workspace shell** — runner / eval / refine (if any) live under the implementation paths above, not duplicated here.

## Deterministic execution

**Proof required:** Questionnaire submitted from the hub's Client Intake form. Answers persisted at `clients/{client_id}/02_intake/questionnaire.json`.

**MCP call that marks this complete** (only this MCP may complete this milestone):

```http
POST https://brandedflow.onrender.com/run
{
  "automation": "submit-client-questionnaire",
  "client_id": "<client_id>",
  "answers": { "...": "one key per schema question id" }
}
```

**Output location:** `hub/outputs/company/clients/{client_id}/onboarding/research-questionnaire.md`
