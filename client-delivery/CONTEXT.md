# client-delivery

Last updated: 2026-05-07

## What this room is

The product Jen sells. NOT how Jen runs her own company — that's `business-os/`.

Two layers:

1. **`factory/`** — the machinery that builds new client installs. Workspaces (brand-os, crm, fieldflow, etc.), milestones, templates, systems. The factory itself doesn't ship to a client — it produces client folders.
2. **`<client-slug>/` folders** — installs being built while the factory puts them together.

Once a client install is fully running, the folder moves to `clients/`. Old website-only jobs (aq-remodeling, enzo-mortgages) already live under `clients/`.

## Why this room is gated

Anything in here can ship to a real builder client. Approval gates apply (operating-contract §10).

- Sending real emails to a client → Jen approval.
- Publishing their site → Jen approval.
- Charging their card → Jen approval.
- Writing to their Airtable for the first time → Jen approval.
- An LLM checker runs before any of those.

## Files in this room

| Path | Job |
|---|---|
| `_template/` | Per-client scaffold. Cloned into `<client-slug>/` when a client signs. |
| `factory/` | The factory itself. See `factory/CONTEXT.md`. |

## Where data flows

- **In:** `client-delivery/_template/` clones into `<client-slug>/`. Per-client Airtable base. Brand assets from intake.
- **Through:** Factory workspaces (research → brand → website → CRM → fieldflow → portal → nurture).
- **Out:** Per-client Netlify site, Airtable base, fieldflow app instance, client portal access, Stripe customer.

## Read first

1. `factory/CONTEXT.md` to see the machinery
2. `_template/` to see the scaffold a new client gets
3. Operating contract §4 (the two zones) and §10 (approval levels)
