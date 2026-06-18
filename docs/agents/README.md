# docs/agents/

**This is documentation FOR agents, not agent code.**

The folder name is misleading. It's a convention the Matt Pocock engineering
skill pack expects to find at this path — three reference files that tell
the skills how this repo handles issues, triage labels, and domain docs:

- `issue-tracker.md` — where issues live (GitHub Issues on `JenCW/brandedflow-v2`)
- `triage-labels.md` — label vocabulary (`needs-triage`, `needs-info`, etc.)
- `domain.md` — multi-context layout pointer (root `CONTEXT.md` → per-room `CONTEXT.md`)

## Where the real agents live

| Kind of agent | Where it lives |
|---|---|
| Department agents (sales, marketing, finance, operations) | `business-os/<dept>/<dept>-agent-api/` — deployed Node services |
| Hub API + onboarding agents | `hub/hub-api/`, `portals/` |
| Claude Code subagents | `.claude/agents/` — Claude Code's native convention (currently empty) |
| Skills the agents load | `.claude/skills/`, `.agents/skills/` |
| Directives the agents follow | `_platform/foundation/directives/` |

## Why this folder isn't renamed

The Matt Pocock skill at `.agents/skills/setup-matt-pocock-skills/SKILL.md`
hardcodes `docs/agents/` in eight places. Renaming would mean editing
third-party skill content (which loses the change if the skill is updated
upstream). A README is the cheaper fix.
