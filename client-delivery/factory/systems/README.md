# Systems (factory module)

## What this is

**“Systems”** = the **integrated delivery stack** for a client after brand/web exist: **CRM**, **lead capture**,
**automations** (n8n), **email**, **Field Flow**, **nurture** — wired so behavior is **repeatable** and **evaluable**.

It is **not** “random Zapier”; it is the **factory module** that owns **deterministic** configs/exports under
`clients/{client_id}/systems/` and calls **Render-hosted** MCP + n8n per directive.

## Relation to other folders

| Folder | Role |
| ------ | ---- |
| `crm/` | **Lead capture + pipeline** (forms, routing, Airtable schema alignment). Often before full **systems** integration. |
| `email-marketing/` | **Campaign / sequence** artifacts and hooks. |
| `fieldflow/` | **Analytics / signal** package delivery. |
| `nurture/` | **Long-cycle follow-up** program definition. |

## Outputs (target)

- `clients/{client_id}/systems/` — JSON manifests, routing tables, non-secret config snapshots.
- **Live truth** for CRM/leads remains **Airtable** unless a directive names another source.

See `systems/skill.md` for execution rules.
