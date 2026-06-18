# Skill: agent-dispatch

## Purpose

Routes incoming tasks to the correct Business OS agent (or client-delivery module) based on task type, context,
and ownership rules.

## When to use

- When a task comes in that isn't clearly owned by the current workspace
- When Jennifer gives a multi-domain request that needs to be split
- When one agent completes work and the next step belongs to a different agent

## Inputs

- Task description (text, voice note transcription, or parsed email/message)
- Optional: urgency signal, source (who sent it or where it originated)
- Optional: related client or project name

## Steps

1. Parse the task — identify the primary action verb and domain (write, build, send, analyze, schedule, deploy,
   etc.)
2. Match to ownership rules:
   - **`business-os/marketing/`** → content creation, LinkedIn, brand audits, content calendar
   - **`business-os/sales/`** → lead qualification, outreach drafts, pipeline reviews
   - **`business-os/finance/`** → P&L, invoices, cost audits, revenue forecasting
   - **`business-os/administration/`** → email triage, calendar prep, task prioritization, scheduling
   - **`clients/_template/client-os/web-zone/website-creation/`** (or factory `web/`) → client website scaffolding,
     copy, deployments
   - **`business-os/operations/`** → MCP scripts, n8n workflows, integration tests
3. If the task spans multiple domains, split into sub-tasks and assign each
4. If ownership is ambiguous, apply the four criteria filter to determine which domain drives the most value
5. Write dispatch record to `hub/outputs/dispatch-log.md` with: timestamp, task summary, assigned path, rationale
6. Surface the dispatch to Jennifer if the task is Tier 1 priority

## Output format

- Console summary: "Dispatched to [path]: [task one-liner]"
- Appended entry in `hub/outputs/dispatch-log.md`

## Rules

- Never execute the routed task from hub — only route it
- Never assign a task to two agents for the same action (split tasks cleanly)
- If no workspace fits, flag to Jennifer rather than guessing
- Dispatch log must be maintained — it's the audit trail for agent work
