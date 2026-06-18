# OGEVU Directive — brandedflow-v2

**Zone:** Foundation
**Status:** Active
**Owner:** Orchestrator (Claude)
**Last updated:** 2026-06-01

---

## What OGEVU is

The runtime for every unit of work in this repo. Five steps. Three agents. No exceptions.

```
O - Orchestrate   (orchestrator)   Route the request to the right zone. Hand off.
G - Govern        (orchestrator)   Read the directive (or create it). Read or find the skill
                                   (or create it). Call only the allowed tools. Hand off to executor.
E - Execute       (executor)       Do the work. Call tools. Run the pass/fail loop until it passes.
                                   The executor cannot mark work done.
V - Validate      (validator)      Compare output against the directive and skill. Pass or fail.
                                   Fail loops back to E.
U - Update        (validator)      Write lessons and writeback. Self-anneal: repair the directive
                                   and skill so the same miss cannot recur. Only the validator
                                   marks work done.
```

Three agents per workspace: orchestrator (O + G), executor (E), validator (V + U).

The shell: probabilistic in the middle (execution), deterministic on every side (input contracts, output schemas, validation gates).

---

## Step contracts

Every handoff between steps must produce a structured output. No freeform prose passed between agents.

### O → G (Orchestrate → Govern)
```json
{
  "request_id": "<uuid>",
  "zone": "<folder-path>",
  "workspace_path": "<relative path to workspace>",
  "request_summary": "<one sentence>",
  "routed_at": "<ISO 8601 timestamp>"
}
```

### G → E (Govern → Execute)
```json
{
  "request_id": "<uuid>",
  "directive_path": "<path to directive.md>",
  "skill_path": "<path to skill.md>",
  "allowed_tools": ["<tool1>", "<tool2>"],
  "inputs": ["<path or inline value>"],
  "governed_at": "<ISO 8601 timestamp>"
}
```

### E → V (Execute → Validate)
```json
{
  "request_id": "<uuid>",
  "attempt": "<integer, starts at 1>",
  "output_path": "<path to outputs/ artifact>",
  "output_summary": "<one sentence>",
  "self_assessment": "pass | uncertain | fail",
  "executed_at": "<ISO 8601 timestamp>"
}
```

### V → U (Validate → Update) — on pass
```json
{
  "request_id": "<uuid>",
  "attempt": "<integer>",
  "validation_result": "pass",
  "validated_at": "<ISO 8601 timestamp>"
}
```

### V → E (Validate → Execute) — on fail (retry)
```json
{
  "request_id": "<uuid>",
  "attempt": "<integer>",
  "validation_result": "fail",
  "failure_reason": "<plain language, one sentence>",
  "repair_instruction": "<concrete fix for the executor>",
  "validated_at": "<ISO 8601 timestamp>"
}
```

---

## Loop-break rule — MANDATORY

The E→V loop has a hard limit. No exceptions.

```
Max retries: 3
```

**On attempt 3 fail:**
1. Executor stops. Does not retry.
2. Validator writes a `LOOP_FAILED` report to `ogevu-reports/loop-failed-<request_id>.json`:
```json
{
  "request_id": "<uuid>",
  "workspace": "<path>",
  "attempts": 3,
  "last_failure_reason": "<plain language>",
  "status": "LOOP_FAILED",
  "failed_at": "<ISO 8601 timestamp>",
  "human_action_required": true
}
```
3. Hub reads this file and surfaces a `LOOP_FAILED` alert on the Chief of Staff dashboard.
4. No agent touches this workspace again until Jen reviews and clears the report.

**Why:** An uncapped retry loop burns API credits silently and stalls the workspace with no visibility. Three attempts is enough signal that the directive or skill needs repair — not more execution.

---

## Self-anneal rule

When V fails and produces a repair instruction, the validator must also update the directive or skill to encode the fix before looping back to E. The same miss cannot recur. If the validator cannot determine what to repair, it writes `LOOP_FAILED` immediately rather than guessing.

---

## Interim agent rule

If a workspace has no agents, directive, or skill yet:
- The orchestrator creates the directive and skill.
- The orchestrator runs as the interim agent (all five steps) until the workspace stands on its own.
- The orchestrator does not defer this to Jen.

---

## Prohibited actions (all agents)

No agent may:
- Mark work done without validator sign-off
- Touch money, real people (external sends), or production inline
- Exceed 3 execution attempts on a single request
- Write outside its own workspace (except Hub status writes via the defined path)
- Use tools not listed in the directive's `allowed_tools`
