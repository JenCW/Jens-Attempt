# ADR-001 CI Safety Gates

Six static checks enforcing the safety boundaries named in
**ADR-001 § Repo Strategy** (`docs/architecture/ADR-001-branded-flow-platform-architecture.md`):

> **CI gates:** row-level-security completeness, never-autonomous assertion,
> no-online-self-modification, no-divergent/per-department/per-tenant runtime,
> raw-query ban, no-raw-credential-in-agent-code.

These are **scaffold-level but runnable**. They run real static checks (grep/glob over owned
source + SQL) and print findings. They are **warn-only today** — every gate exits 0 even when it
finds violations — so they cannot break the live build while the mesh is mid-evolution. Where a
gate needs runtime/AST wiring it can't do statically, that point is marked `TODO(adr-gate):` in
the script and the gate exits 0.

## The gates

| # | Script | ADR clause enforced | What the static check does | What is stubbed (`TODO(adr-gate)`) |
|---|--------|---------------------|----------------------------|-------------------------------------|
| 1 | `01-rls-completeness.sh` | § Data Boundaries; § Definition of Done | For every `CREATE TABLE` in tracked `.sql`, require ENABLE **and** FORCE row-level security + a tenant-key column (`workspace_id`/`builder_id`/`tenant_id`). | Live Neon introspection (`pg_class.relforcerowsecurity` over all owned tables + cross-tenant negative test) — the runtime boot self-test is the authoritative check. |
| 2 | `02-never-autonomous.sh` | § Agent Boundaries; § Non-Goals | Find external/irreversible action call sites (send email/SMS, add-to-campaign, Stripe charge, place call) and flag any whose file has no approval-token / approval-gate reference. | Proving each Do-executor call consumes an **action-bound, single-use, broker-verified** approval token on a **separate trust boundary**. |
| 3 | `03-no-online-self-modification.sh` | § Goals/Non-Goals | Flag dynamic code exec (`eval`, `new Function`, `vm.runIn`, variable-path `require(<ident>)`) and runtime writes whose **target literal** is a source/behavior file (`*.js/*.ts/*.env/package.json`), plus runtime `git commit/push` / `npm install`. | AST/taint pass to classify each write target as source(behavior) vs data(artifact). |
| 4 | `04-no-divergent-runtime.sh` | § App Boundaries; § Selected Architecture | Inventory deploy descriptors (`render.yaml`/`Dockerfile`); flag separate-service, per-department, and per-client/per-tenant deploys (target is one runtime + worker + broker + voice-ingress; modules are parameters). | The enforcing threshold — set once the runtime/worker/broker/voice-ingress consolidation lands. |
| 5 | `05-raw-query-ban.sh` | § Data Boundaries; § Mitigation Plan | Flag any `.query()` call site in a file that never references the tenant-tx wrapper (`withTenant` / `SET LOCAL app.workspace_id`). Opener/migrator/broker paths are exempt. | AST scope check that each `.query()` runs **inside** a `withTenant()` callback; ban string-concatenated SQL. |
| 6 | `06-no-raw-credential-in-agent-code.sh` | § Repo Strategy; § Security Boundaries | In `business-os/**` and `hub/**`, flag raw vendor credential reads from `process.env` and hardcoded secret-shaped literals. Creds must come from the broker. Broker service is exempt. | Separate presence-check booleans from real consumption; allowlist thin broker-backed adapters after the Phase-2 broker cutover. |

`_lib.sh` is shared: it sets the scan dirs (`business-os hub _platform`), excludes vendored/build
output (`node_modules`, `dist`, `.next`, `.netlify`, `.snapshots`, `min.js`, …), and owns the
warn-only-vs-enforcing switch.

## Run locally

```bash
# one gate
bash .github/gates/05-raw-query-ban.sh

# all six
for g in .github/gates/0*.sh; do bash "$g"; done
```

Each prints `✓` (pass), `✗` (finding), `·` (TODO/stub), and a final
`RESULT: <gate> — PASS|WARN|FAIL`.

## Flip a gate from warn-only to enforcing

Findings still print in warn-only mode; the difference is the exit code (and therefore whether CI
goes red).

- **One gate, in CI:** add its env var to that step in `.github/workflows/adr-gates.yml`:

  ```yaml
  - name: Gate 5 — raw-query ban
    env:
      ADR_GATE_ENFORCE: "1"     # this gate now exits 1 on findings → blocks the build
    run: bash .github/gates/05-raw-query-ban.sh
  ```

- **One gate, locally:** `ADR_GATE_ENFORCE=1 bash .github/gates/05-raw-query-ban.sh`

- **All gates at once:** set `ADR_GATES_ENFORCE_ALL=1` (job-level `env:` in the workflow, or
  inline locally). Use this only once the repo is clean enough not to red-wall every PR.

**Recommended order to make enforcing** (cheapest to clear first): 4 → 3 → 6 → 5 → 2 → 1.
Gate 1 (RLS) and gate 5 (raw-query) carry the most current findings and are the load-bearing
isolation gates — enforce them last, after the Phase-2/Phase-3 cutover, paired with the runtime
boot self-test.
