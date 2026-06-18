# Company operations factory (folder: `client-delivery/factory/`)

**Historical folder name:** `client-delivery/factory/` — keep path for links and tooling; **scope** is **how
branded+flow runs as a business**, not per–builder-client delivery.

**Rule:** registry + milestone shells live here; **default artifact breadcrumbs** → **`hub/outputs/company/`** (see
**`milestones/manifest.json`**). **Per–builder-client** work uses **`clients/{client_id}/`** + **`clients/_template/client-os/`**.

**Artifacts (JSON is optional):** `ARTIFACTS.md` — JSON is for **machine eval** stubs, not every milestone.

## Workspaces (repeatable units) — start here

**`workspaces/`** catalogs **repeatable deterministic workspace shells**: one folder per unit, each with a short
`README.md`. **List + IDs:** `workspaces/manifest.json` — points at **implementations** (runners), including:

- **Research / ICP / initiation** → **`business-os/sales/research/`** (and **`business-os/sales/target-list/`**)
- **Systems** (shared runner/eval/refine stubs) → **`client-delivery/factory/systems/`**
- **Brand-os / website** demos → **`client-delivery/factory/workspaces/brand-os/`**, **`.../website/`**

**Terminology:** **Workspace** = catalog entry under `workspaces/`. **Business OS** (`business-os/`) = five company
agents + **sales** research runners. **Client workspace** = `clients/{client_id}/` for builder clients.

**Validators + writeback:** each folder under `workspaces/<id>/` has `validators/validate.js` (stub until you add real
checks) and `writeback/` for session notes. Run all factory validators from repo root: `npm run verify:cdf`. Stage /
signal map: `foundation/governance/stage-model-canonical.md`, `docs/operating-model-signal-flow.md`.

## Milestones (fixed checklist — internal order)

**Plain English:** Ordered steps for **your** company execution (not “random firefighting”). **Not** financial — **order
of work**.

**Full list:** `milestones/manifest.json` — phases, `cdf.*` IDs, `outputs`, hardening (`planned` | `stub` | `locked`).

**How to use it:**

+ Regenerate milestone READMEs: `node client-delivery/factory/workspaces/sync-from-manifest.js`
+ Playbook: `foundation/directives/client-delivery/cd-factory-milestones-playbook.md`
+ Directive index: `foundation/directives/client-delivery/README.md`

## Research / ICP / target list (runners)

**One-shot initiation:** from repo root:

```bash
node business-os/sales/research/initiation/run-all.js <client_id> "<query>"
```

`<client_id>` is a **safe slug** for artifact paths (used with `clients/{client_id}/` when runners emit client-scoped
JSON — for **pure company** runs, prefer a dedicated internal slug and still respect path guards in
`business-os/sales/research/_lib/stub-deterministic.js`).

## What you sell vs where it lives

**Packaging canon:** **`_platform/foundation/identity/business-info.md`** (Foundation/Elevate tiers, pricing) and **`_platform/foundation/operating-contract.md`** (operating philosophy). **Client delivery tree:** **`clients/_template/client-os/`** and
each **`clients/{client_id}/`**. This factory **does not** replace the client workspace — it organizes **your**
internal repeatability and hub outputs.

Canonical duplicate of the four-layer map: **`ARCHITECTURE.md`**. **Routing keys:** **`routing-index.md`**
(`company-factory.*`).
