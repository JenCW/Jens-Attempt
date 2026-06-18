# mcp-server — boundary note

Component disposition: **Refactor** — load-bearing (the only live lead / Retell /
execution surface), but it hands the full vendor key set to every automation with
no per-automation/per-tenant scoping. Keep the dispatcher; move custody behind the
broker.
Basis: ADR-001 § Service Boundaries, § System Dispositions ("brandedflow-MCP").

See `README.md` for endpoints, deploy, and automation authoring. This note is the
boundary contract only. (The `app_runtime` DB cutover is landed; the broker
front-door evolution continues here.)

## PURPOSE

Be the platform's **execution dispatcher** — the deterministic "Do" surface that
runs automations the same way every time — and evolve into the **broker's front
door**: the place callers reach to run an automation, with the broker behind it
handing out the scoped creds that run needs.

## OWNS

- The execution dispatch surface: public `POST /lead`, the Retell inbound
  webhook, the automation runner, and the memory proxy that forwards to bf-signal.
- The `action_ledger` of what ran.
- The request path that, per run, asks the broker for the exact scoped credentials
  that automation is allowed (the broker enforces `manifest.json`).

## MUST

- Hold **zero** stored vendor keys. Obtain per-run, per-tenant scoped creds from
  the broker (`POST /creds/issue`) at execution time, and pass only those to the
  automation.
- Authenticate callers and pass tenant context to the broker so grants are scoped
  to the right tenant (tenant-zero vs. client).
- Run DB access as the non-owner, non-bypass `app_runtime` role; keep the memory
  path a proxy to bf-signal (the single memory runtime), not a second store.
- Record executions to `action_ledger`.

## MUST NOT

- Store vendor keys, or hand an automation the full vendor key set (the exact
  custody failure this refactor removes).
- Become a second credential-holding server — it is the broker's front door, not a
  parallel vault (ADR-001 rejects "a second credential-holding MCP server").
- Run its own memory storage (the old memory-storage code here is dead; do not
  revive it).
- Import any workflow module (platform never imports workflow — see
  `docs/architecture/import-seam.md`).
