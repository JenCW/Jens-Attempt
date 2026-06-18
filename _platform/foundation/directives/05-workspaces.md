# Workspace Directive — brandedflow-v2

**Zone:** Foundation
**Status:** Active
**Owner:** Orchestrator (Claude)
**Last updated:** 2026-06-01

---

## What a workspace is

The unit of control. Every department, product, and client install runs inside one. No workspace = no control. Full stop.

A workspace is self-contained. Nothing leaks in or out except:
- Hub status writes to `hub/outputs/company/<dept>/status.json`
- BF-Signal lesson writes (authenticated, per write key)

---

## Standard structure

```
workspace/
  CLAUDE.md                  # Local override — points to root CLAUDE.md or adds workspace-specific rules
  orchestrator-agent.md      # O + G agent definition
  executor-agent.md          # E agent definition
  validator-agent.md         # V + U agent definition
  directive.md               # What this workspace does, allowed tools, success criteria
  skill.md                   # How to do it — the method
  lessons.md                 # Running log of what went wrong and what was fixed
  writeback.md               # Durable outputs and decisions from this workspace
  inputs/                    # Source material for runs
  outputs/                   # Artifacts produced by the executor
  ogevu-reports/             # Step completion status and loop-failed reports
```

Every file above must exist before the workspace handles a live request. If files are missing, the orchestrator creates them before routing any work in.

---

## How to create a new workspace

Use the template. Do not build from scratch.

1. Copy `_platform/foundation/workspace-template/` to your target path.
2. Rename the folder to your workspace name (kebab-case).
3. Fill in `directive.md` — what this workspace does, allowed tools, success criteria.
4. Fill in `skill.md` — how the work gets done.
5. The three agent `.md` files are pre-populated with the standard OGEVU roles. Edit only if this workspace has non-standard tool permissions.
6. Leave `lessons.md`, `writeback.md`, `inputs/`, `outputs/`, `ogevu-reports/` empty — they fill on first run.

Or use the slash command: `/new-workspace <name> <zone>` — the orchestrator clones the template and places it at the right path. **(Planned — command not built yet. Until it exists, copy the template by hand per the steps above.)**

---

## directive.md required fields

Every `directive.md` must contain:

```markdown
# Directive — <workspace name>

**Zone:** <folder>
**Status:** active | not-ready | retired
**Purpose:** <one sentence>

## Allowed tools
- <tool name>: <what it's used for>

## Success criteria
- <measurable condition 1>
- <measurable condition 2>

## Prohibited actions
- <what this workspace must never do>
```

---

## skill.md required fields

Every `skill.md` must contain:

```markdown
# Skill — <workspace name>

**Version:** <semver, start at 1.0.0>
**Last updated:** <date>

## Steps
1. <step>
2. <step>

## Output format
<describe or paste the expected output schema — JSON, markdown, etc.>

## Known failure modes
- <failure>: <how to handle it>
```

---

## Status writes

After every OGEVU run, the workspace writes a status summary:

**Path:** `hub/outputs/company/<dept>/status.json`

```json
{
  "workspace": "<path>",
  "last_run": "<ISO 8601 timestamp>",
  "status": "pass | fail | loop_failed | not_started",
  "last_request_id": "<uuid>",
  "summary": "<one sentence>"
}
```

The Hub flags any status where `last_run` is older than the expected run interval as `STALE`. STALE = visible on the dashboard immediately.

---

## NOT_READY workspaces

If a workspace folder exists but has no directive, agents, or skill yet, it must contain a `NOT_READY.md` stub:

```markdown
# NOT_READY — <workspace name>

**Status:** not-ready
**Reason:** <why it hasn't been built yet>
**Do not auto-create directive or skill for this workspace.**
**Route requests here to Jen for decision, not to the interim agent.**
```

The orchestrator must not auto-create directives or run interim agent logic for a `NOT_READY` workspace. Surface to Jen first.

---

## Workspace registry

**(Planned — `_platform/foundation/registries/` is not built yet. The schema below is the target; `/prime` does not read it today.)**

Every live workspace is registered at `_platform/foundation/registries/workspaces.json`:

```json
[
  {
    "name": "<workspace name>",
    "path": "<relative path>",
    "status": "active | not-ready | retired",
    "zone": "<top-level folder>",
    "added": "<ISO 8601 date>"
  }
]
```

Once built, the orchestrator checks this registry on every `/prime` to surface any unregistered or stale workspaces.

---

## Isolation rules

- Agents in workspace A cannot read, write, or call into workspace B directly.
- Cross-workspace data flows through `hub/outputs/` or BF-Signal only.
- Client installs (`clients/<slug>/`) are fully isolated — no shared state between clients.
