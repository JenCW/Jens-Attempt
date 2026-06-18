# client-delivery/factory

Last updated: 2026-05-07

## What this room is

The machinery that makes a new client install. Not a client folder itself. A parts-and-tools warehouse plus assembly line.

18 workspace IDs in the manifest (12 top-level workspace folders plus 6 research sub-workspaces). Each makes one piece of a Foundation/Elevate install. A new client moves through the workspaces in order via the milestone manifest.

## Workspace folders

| Workspace | Produces |
|---|---|
| `research/` | ICP, competitive analysis, niche definition, differentiator |
| `brand-os/` | Brand strategy, positioning, voice, color, typography, logo direction, guidelines |
| `website/` | Client website (Netlify deploy) |
| `design-production/` | Logo files, social templates, asset library |
| `crm/` | Per-client Airtable base + schema |
| `email-marketing/` | First nurture sequence (drafted, gated) |
| `fieldflow/` | Field Flow app instance for the client (super → sub voice routing) |
| `portal/` | Client Portal instance (login + dashboard for builder + homeowner) |
| `nurture/` | Legacy Loop sequence (birthdays/weather/maintenance/milestones) |
| `reporting/` | KPI dashboard for the client |
| `elevate-optional/` | Elevate-tier additions: change-order management, weekly homeowner photo updates |
| `onboarding/` | Intake → handoff into the workspace pipeline |

## Files in this room

| Path | Job |
|---|---|
| `workspaces/` | The workspace folders above, each with its own `directive.md` + tooling |
| `workspaces/manifest.json` | The 47-phase milestone graph |
| `workspaces/_template/` | Starter kit for a new workspace |
| `workspaces/sync-from-manifest.js` | Re-syncs workspace folders from manifest |
| `_templates/` | Starter kits a new client folder needs |
| `milestones/manifest.json` | The 47 phases that take a client from signed → live |
| `systems/` | Eval/refine/runner machinery the workspaces share |
| `ARTIFACTS.md` | The list of files each install produces |

## Where data flows

- **In:** Client intake (from `onboarding/`), brand assets, signed contract.
- **Through:** Each workspace runs its directive on the client folder. Produces files.
- **Out:** A complete client install. Site live. CRM filled. Fieldflow and portal running. Sequences armed.

## Boundary

- Factory work on a client folder is gated (see `client-delivery/CONTEXT.md` §Why this room is gated).
- Workspaces draft and check. Jen approves the no-going-back steps.
- Phase 7 (build-todo) audits this whole room before running a dummy client through it.

## Read first

1. `README.md`
2. `ARTIFACTS.md` — what installs produce
3. `milestones/manifest.json` — the 47-phase order
4. Each workspace's `directive.md` when entering it
