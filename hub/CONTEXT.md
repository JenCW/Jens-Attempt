# hub

Last updated: 2026-05-07

## What this room is

Jen's operator screen. The page she opens to see what every department did yesterday and what needs her eyes today. Lives at `hub.brandedandflow.com` (Netlify, Vite/React app).

Hub is for **Jen**, not for clients. Clients see `portals/client-portal-app/`.

## What it shows

- Status from each business-os dept (sales, marketing, finance, ops, admin) — served by hub-api, which pulls together `business-os/<dept>/writeback/status.json` files.
- Daily roll-up (Phase 6.4: Telegram or email).
- Open items waiting on Jen's yes.

## Files in this room

| Path | Job |
|---|---|
| `app/` | Vite/React app source — the dashboard |
| `directives/` | Hub-specific directives |
| `marketing-agent/` | Marketing agent UI (lives at `bf-marketing-agent.netlify.app`). Standalone app with its own API and Netlify deploy — not embedded inside hub/app. |
| `sales-agent/` | Sales agent UI. Standalone app with its own API and Netlify deploy — not embedded inside hub/app. |
| `outputs/` | Generated files the hub serves |
| `schemas/` | Hub data shape contracts |
| `skills/` | Reusable hub patterns |

## Where data flows

- **In:** hub/app sends all requests through hub-api (`localhost:4001` in dev, `VITE_HUB_API_URL` in prod). Hub-api pulls together data from `business-os/<dept>/writeback/status.json` files. Hub/app never reads those files directly. Hub-api source lives at `hub/hub-api/`. BF-Signal for memory snippets.
- **Through:** Roll-up in `app/`.
- **Out:** Rendered dashboard + daily roll-up.

## Boundary

- Read-only on most data. Kicking off a re-run from hub is OK (reversible).
- Approving an irreversible action via hub → still needs Jen's explicit yes click. Hub does not auto-approve.

## Read first

1. `app/` README
2. `hub-api/` for the API contract
3. Latest `business-os/<dept>/writeback/status.json` for what's flowing in
