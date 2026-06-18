# {Client Name} — Live Client Workspace

Inherits from: `foundation/GLOBAL-RULES.md`
Governance profile: `clients/{client_id}/`
Live CRM/pipeline: Airtable (source of truth — not this repo)

This is a live installed client system. It is an output target, not a work surface.
Factory logic lives in `client-delivery/factory/workspaces/`.
This folder receives artifacts produced by factory workspace executors.

## Structure
| Folder | Contents |
|--------|----------|
| `client-os/` | Zones → modules → skills for this client |
| `research/` | Research artifacts |
| `brand/` | Brand artifacts |
| `website/` | Website working copy |
| `systems/` | CRM exports, automation configs |
| `reporting/` | Client reports |
| `icp/` | Client ICP definition |
| `target-list/` | Client target list |

## Write Rules
- Factory writes here via directive-approved executors only
- Hub reads from here for KPIs — do not break path conventions
- No agent writes here except via an approved executor

## Optional Workspace Files
- `directive.md` — add ONLY if this client has exceptions from the factory standard
- `skill.md` — add ONLY if this client has client-specific sequencing or rules
