# Onboarding — Client Delivery Workspace

What this workspace must deliver → [`directive.md`](./directive.md) + [`directives/setup-client-onboarding.md`](./directives/setup-client-onboarding.md).
How to deliver it → [`skill.md`](./skill.md) + [`skills/client-onboarding-skill.md`](./skills/client-onboarding-skill.md).
Agent definition → [`agent.md`](./agent.md).
Everything at a glance → [`INDEX.md`](./INDEX.md).

Inherits from `foundation/GLOBAL-RULES.md` + `foundation/directives/operating-contract.md`.

## Folder layout

- `directive.md` — workspace directive (frontmatter + mission)
- `skill.md` — workspace skill (deterministic flow)
- `agent.md` — agent definition (canonical; mirrored to `.claude/agents/`)
- `INDEX.md` — registry of every onboarding asset
- `directives/` — long-form directives (e.g. `setup-client-onboarding.md`)
- `skills/` — long-form skills (e.g. `client-onboarding-skill.md`)
- `tools/` — the executors (MCPs auto-loaded by the MCP server)
  - `tools/_lib/` — shared stage logic + bridge to cross-phase utilities
- `schema/` — questionnaire definition (`questionnaire-schema.json`)
- `ui/` — parked UI components (markdown with source preserved; not wired to any app yet — e.g. `ClientIntake.md` waiting for `portals/client-portal-app/`)
- `n8n/` — n8n workflow JSON (canonical; imported by `_platform/mcps/import-n8n-workflows.js`)
- `validators/` — file-layout checker
- `writeback/` — captured learnings flow out from here
- `<milestone>/` — one folder per milestone (thin README; implementation lives in the tool/schema layer)
