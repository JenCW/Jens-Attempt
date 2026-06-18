# clients

Last updated: 2026-05-07

## What this room is

Live client installs. One subfolder per builder. Each one is fully installed and running.

**Current contents** (older website-only jobs, before Foundation/Elevate):
- `aq-remodeling/`
- `enzo-mortgages/`

First full Foundation install still pending. Phase 8 of `docs/build-todo.md` creates that folder (Jen-as-dummy SoCal builder).

## Naming

`clients/{builder-name-kebab}/`. Examples once populated:
- `clients/jen-builder-co/`
- `clients/highridge-homes/`
- `clients/coastal-collection/`

## How a folder lands here

A folder lives in `client-delivery/<slug>/` while the install is being put together. When the factory has finished everything (research → brand → website live → CRM populated → fieldflow + portal running → nurture armed), the folder moves to `clients/<slug>/`.

That move = the install is "live" and the client is in production.

## What's inside each client folder

(Started from `client-delivery/_template/` then customized by the factory workspaces.)

- `intake.md` — what the builder told Jen
- `brand/` — strategy, voice, color, typography, logo, guidelines
- `website/` — site source + deploy info
- `crm/` — Airtable base ID + schema
- `fieldflow/` — instance config
- `portal/` — login + dashboard config
- `nurture/` — sequences armed
- `reporting/` — dashboard config
- `runlog.md` — what shipped, when, by whom

## Boundary

Same gates as `client-delivery/` (operating-contract §4, §10). Anything you can't undo on the client (real email, real charge, site publish, first Airtable write) → Jen explicit yes.

Live clients have higher stakes than work-in-progress folders. Daily ops should rarely change config without a new directive.

## Read first

1. The client's own `intake.md`
2. The client's `runlog.md`
3. `client-delivery/factory/CONTEXT.md` for what built this folder
