# broker — boundary note

Component disposition: **new platform component** standing up the credential trust
boundary ADR-001 calls for. It is the counterpart to the MCP **Refactor** (move
custody behind the broker) and the system-wide Security Boundaries decision.
Basis: ADR-001 § Security Boundaries, § Tenant Boundaries, § System Dispositions
("brandedflow-MCP" Refactor + the broker decision).

See `README.md` for setup, rotation, and the live endpoint surface. This note is
the boundary contract only.

## PURPOSE

Be the single credential trust boundary for the whole platform. All vendor keys
live here, encrypted, and nowhere else. The broker issues scoped, short-lived,
logged, one-shot grants to authenticated callers (MCP today; the runtime executor
later) so that no agent, workflow, or service ever holds a raw vendor key.

## OWNS

- All vendor secrets — AES-256-GCM-encrypted in `broker.vault`, in the `broker`
  schema owned by `broker_svc` only (invisible to `app_runtime` and other
  services).
- The broker master key and tokens — live ONLY in this service's Render env, never
  in the shared env group, never in the repo. The runtime/executor can never read
  the master key.
- `manifest.json` — the authoritative map of which vendors each automation may
  ever receive, and which secret names each vendor owns.
- The issuance log (`broker.issuance_log`) — every grant: automation, tenant,
  vendors, caller, time.

## MUST

- Enforce `manifest.json` server-side on `/creds/issue`: an automation can only
  ever be issued the vendors listed for it; anything else gets an empty set.
- Scope every grant by `tenant` and by the tenant-zero-vs-client distinction;
  `tenant-zero` is branded+Flow itself. Tenant-zero's keys and each client's keys
  resolve in strictly separate vault rows `(vendor, tenant)`.
- Log every issuance — including empty/no-secret ones — before returning.
- Authenticate every caller (`x-broker-token`; admin routes require the admin
  token) with constant-time comparison.
- Refuse to boot without master key + tokens + DB, and fail closed (self-test
  encrypt on boot).

## MUST NOT

- Hand out the full vendor key set to a caller (the exact custody failure this
  replaces).
- Store, log, or return any plaintext secret value (inventory/log expose
  metadata only — vendor, tenant, timestamps, never ciphertext or values).
- Let the master key or admin tokens leave this service's env, or be readable by
  the runtime/executor.
- Accept vault writes for vendors/keys not declared in `manifest.json`.
- Import any workflow module (platform never imports workflow — see
  `docs/architecture/import-seam.md`).

## Known gap (documented in `README.md`)

No network-layer egress allowlist on Render yet — ADR-001 names the egress
allowlist as a target control; revisit at runtime consolidation.
