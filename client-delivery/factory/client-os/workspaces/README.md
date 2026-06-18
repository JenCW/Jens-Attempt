# Milestone workspaces (one folder per manifest step)

Every row in **`../milestones/manifest.json`** maps to a folder here:

```text
workspaces/{phase-id}/{milestone-slug}/README.md
```

**Example:** `cdf.onboarding.commercial-lock` → `onboarding/commercial-lock/README.md`.

These are **thin registry shells** — open the folder when executing that milestone. **Runners** live under the
**implementation** paths listed in each README (often **`business-os/sales/research/`** or **`client-delivery/factory/systems/`**).

## Regenerate from manifest

When you add or rename milestones in `../milestones/manifest.json`, run:

```bash
node client-delivery/factory/workspaces/sync-from-manifest.js
```

## Artifacts are not “all JSON”

Read **`../ARTIFACTS.md`**. **`outputs`** in the manifest is a **default breadcrumb**; **`artifact_kind`** marks
machine-eval steps.
