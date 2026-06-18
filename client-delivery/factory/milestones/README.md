# Milestones manifest

**File:** `manifest.json` — phases, ordered `cdf.*` milestones, default `outputs` (breadcrumbs under
`hub/outputs/company/`), `artifact_kind`, `hardening`.

**Scope:** **branded+flow internal** company operations — not the per–builder-client folder under `clients/`.

**Regenerate workspace READMEs** after editing the manifest:

```bash
node client-delivery/factory/workspaces/sync-from-manifest.js
```

**Playbook:** `foundation/directives/client-delivery/cd-factory-milestones-playbook.md`
