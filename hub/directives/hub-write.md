# Hub write — Directive

**Purpose:** Defines which tasks/agents may write to `hub/` (company current status at repo root).

## Rule

A task may write to `hub/` only when all three are true:

1. **This directive** (or a task-specific directive) explicitly allows the hub update for this task type.
2. The active contract includes `hub/` in `allowed_paths` (behavioral guidance for executor; no hook enforces this).
3. The task writes using the **approved hub status schema** (see `hub/schemas/hub-status-schema.md`).

If any of the above are missing, the task may **read** from hub but may **not** write.

## Allowed to update hub (when contract + schema satisfied)

- Session wrap summary (current-state, next action, lessons) — when directive and contract permit.
- Workspace completion summaries that feed company status — when directive and contract permit.
- **Cowork session status updates** (approved by Jennifer 2026-06-10): any Cowork/Claude session that writes a dept `status.json` under `hub/outputs/company/<dept>/` must ALSO push it live with `POST https://brandedflow-hub-api.onrender.com/status/<dept>` (write key via `x-hub-key` header). Status payloads only — never tasks, code, or deliverables through this route.
- **Calendar week sync** (approved by Jennifer 2026-06-11, replacing the ICS-link manual step she declined): sessions with Google Calendar access may push the current week's events with `POST /calendar/week` (same write key). Display data only — events are read from Jen's calendar, never written to it.
- **Comms brief** (approved by Jennifer 2026-06-11): the Cowork comms agent may push its end-of-run triage with `POST /comms/brief` (same write key) — triaged emails, action items, work statuses, counts. Display data only — this pipe never sends, replies, or acts on email; Cowork reports, the Hub shows. A fresh brief (under 24h) is preferred by `/intelligence/communication` over live pulls.
- Other task types may be added here with Jennifer's approval.

## Not allowed

- Execution writes that are not status updates (e.g. code, client deliverables) never write to hub.
- No task may write to hub without directive + contract + schema.
