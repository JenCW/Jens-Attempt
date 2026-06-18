# hub/hub-api — workflow diagram

> Express server. One 2752-line `index.js` file. Hosted on Render as `brandedflow-hub-api`
> (URL: `https://brandedflow-hub-api.onrender.com`). Powers the Hub UI at `hub.brandedandflow.com`.
> 24 HTTP routes. Touches Airtable, Stripe, Retell, n8n, the MCP server, the local
> filesystem, and the git CLI. Spawns child processes (`node business-os/<dept>/run.js`)
> on demand.

Generated 2026-05-23 from a full read of `index.js`, `package.json`, `.env.example`, `README.md`, `data/`, `test/`.

---

## Diagram 1 — End-to-end flow

```mermaid
flowchart TD
  classDef route fill:#1f3a5c,stroke:#7aa2f7,color:#cdd6f4
  classDef script fill:#3b2a52,stroke:#bb9af7,color:#cdd6f4
  classDef helper fill:#1f3a32,stroke:#9ece6a,color:#cdd6f4
  classDef data fill:#3a2f1e,stroke:#e0af68,color:#cdd6f4
  classDef ext fill:#52262e,stroke:#f7768e,color:#cdd6f4
  classDef gate fill:#1a1b26,stroke:#f7768e,stroke-width:2px,color:#f7768e
  classDef unwired fill:#1a1b26,stroke:#565f89,stroke-dasharray:5 5,color:#a9b1d6

  Client([Hub UI · external callers · cron]):::route

  subgraph Entry[Boot · index.js:1-106]
    Boot["Express app on PORT 4001<br/>(env HUB_API_PORT)"]:::script
    LoadTasks["Load data/tasks.json → memory<br/>index.js:142-154"]:::script
    LoadLI["Load data/linkedin-drafts.json<br/>index.js:165-177"]:::script
    LoadMktTodo["Load marketing-todo-agents from plan text<br/>index.js:1191-1203"]:::script
    Seed["Seed marketing-todo tasks into tasks list<br/>index.js:1212-1241"]:::script
    StartSched["startAgentScheduler() · setInterval per agent<br/>index.js:909-960"]:::script
  end

  RootGate{{"<b>⚠ PATH-ROOT GATE</b><br/>REPO_ROOT = __dirname/../../..<br/>resolves <i>above</i> the repo on Render<br/>(rootDir = hub/hub-api)<br/>Any read under REPO_ROOT fails silently"}}:::gate

  subgraph Routes[24 HTTP routes · index.js:1343-2730]
    direction TB
    R_health["GET /health<br/>liveness only"]:::route
    R_tasks_get["GET /tasks?date=…<br/>list + overdue rollover"]:::route
    R_tasks_post["POST /tasks<br/>create"]:::route
    R_tasks_patch["PATCH /tasks/:id<br/>toggle complete"]:::route
    R_inbox["POST /inbox/tasks · /inbox/task<br/>LLM task inbox (auth-gated)"]:::route
    R_intake_schema["GET /intake/schema"]:::unwired
    R_intake_clients["GET /intake/clients<br/>list onboarded clients"]:::unwired
    R_intake_status["GET /intake/status/:id"]:::unwired
    R_intake_submit["POST /intake/submit<br/>save questionnaire"]:::unwired
    R_li_get["GET /linkedin/drafts<br/>list recent batches"]:::route
    R_li_post["POST /linkedin/drafts<br/>n8n agent webhook target"]:::route
    R_auto_list["GET /automations<br/>MCP + n8n merged catalog"]:::route
    R_auto_run["POST /automations/run<br/>MCP-only execution"]:::route
    R_ag_status["GET /agents/status"]:::route
    R_ag_run["POST /agents/run<br/>spawn dept run.js"]:::route
    R_systems["GET /systems<br/>env-presence check"]:::route
    R_mb["GET /morning-brief"]:::route
    R_int_plans["GET /intelligence/plans"]:::unwired
    R_int_updates["GET /intelligence/updates<br/>n8n exec feeds + research"]:::route
    R_int_market["GET /intelligence/market-landscape<br/>sitemap + robots + research"]:::route
    R_int_workspace["GET /intelligence/workspace<br/>git status / log"]:::unwired
    R_int_mktg["GET /intelligence/marketing"]:::route
    R_int_sales["GET /intelligence/sales"]:::route
    R_int_fin["GET /intelligence/financial<br/>Stripe"]:::route
    R_int_comm["GET /intelligence/communication<br/>Outlook + Retell + SMS"]:::route
    R_int_clients["GET /intelligence/clients<br/>Airtable active clients"]:::route
    R_2brain_get["GET /second-brain<br/>Airtable ideas"]:::route
    R_2brain_post["POST /second-brain/capture<br/>n8n webhook"]:::route
  end

  subgraph Helpers[Helpers · all inline in index.js]
    H_mcpAuto["fetchMcpAutomations()<br/>962-988"]:::helper
    H_n8nWF["fetchN8nWorkflows()<br/>990-1022"]:::helper
    H_n8nExec["fetchN8nExecutions()<br/>1024-1041"]:::helper
    H_marketState["readMarketingHubState()<br/>284-297"]:::helper
    H_summarize["summarizeMarketingPosts() · buildExecutionFeed()"]:::helper
    H_iq["buildSalesInterventionQueue · buildMarketingInterventionQueue"]:::helper
    H_telem["getAgentTelemetry · getAgentStatuses<br/>676-742"]:::helper
    H_runShell["runShell() · spawn() with stdout/stderr capture<br/>108-132"]:::helper
    H_runAgent["runAgentScript() · spawn node …<br/>744-786 (8-min timeout)"]:::helper
    H_runMcp["runMcpLocal() · require(REPO_ROOT/4-automate/mcps/…)<br/>1360-1369"]:::helper
    H_writeAuth["getWriteKeyFromRequest()<br/>218-225 (x-hub-key / Bearer)"]:::helper
    H_planRead["readPlanDocument()<br/>1071-1099"]:::helper
    H_research["getRecentResearchFiles()<br/>1269-1292"]:::helper
    H_websiteSnap["getWebsiteAndMarketSnapshot()<br/>1294-1341"]:::helper
  end

  subgraph LocalData[Local filesystem]
    F_tasks[("data/tasks.json<br/>read on boot · written on every mutation")]:::data
    F_li[("data/linkedin-drafts.json")]:::data
    F_status[("REPO_ROOT/hub/outputs/company/&lt;dept&gt;/status.json<br/>5 agent status files")]:::data
    F_clients[("REPO_ROOT/clients/&lt;slug&gt;/client-profile.json")]:::data
    F_questionnaire[("REPO_ROOT/client-delivery-factory/.../questionnaire-schema.json")]:::data
    F_salesLeads[("REPO_ROOT/5-build/portals/sales-agent-api/data/leads.json<br/><i>stale path</i>")]:::data
    F_mktData[("REPO_ROOT/5-build/portals/marketing-agent-api/data/<br/>calendar · signals · blog-posts<br/><i>stale path</i>")]:::data
    F_plans[("ROOT_DIR/company/sales/*.txt · marketing strategy text<br/><i>stale path</i>")]:::data
    F_research[("ROOT_DIR/company/research/*.md|txt|json<br/><i>stale path</i>")]:::data
    F_mcps[("REPO_ROOT/4-automate/mcps/&lt;name&gt;.js<br/><i>stale path · repo uses _platform/mcps/</i>")]:::data
    F_agents[("REPO_ROOT/business-os/&lt;dept&gt;/run.js<br/>spawned by /agents/run")]:::data
  end

  AutoGate{{"AGENT_AUTORUN_ENABLED?<br/>(default false)"}}:::gate
  AuthGate{{"HUB_WRITE_KEYS · X-HUB-KEY header<br/>Bearer token"}}:::gate
  KeysGate{{"<b>External-service env-var gates</b><br/>MCP_API_KEYS · N8N_API_KEY · AIRTABLE_PERSONAL_ACCESS_TOKEN<br/>STRIPE_SECRET_KEY · RETELL_API_KEY · N8N_CAPTURE_WEBHOOK_URL"}}:::gate
  ConcurrencyGate{{"activeAgentRun lock<br/>409 if any agent already running<br/>index.js:803-812"}}:::gate

  subgraph Externals[External services]
    E_MCP["<b>MCP server</b><br/>brandedflow.onrender.com<br/>routes: /automations · /run · /health"]:::ext
    E_n8n["<b>n8n</b><br/>n8n-automation-r6iy.onrender.com<br/>routes: /api/v1/workflows · /api/v1/executions · /healthz"]:::ext
    E_n8nHook["<b>n8n capture webhook</b><br/>N8N_CAPTURE_WEBHOOK_URL (env)"]:::ext
    E_air["<b>Airtable</b><br/>api.airtable.com/v0/&lt;base&gt;/&lt;table&gt;<br/>master leads · communications · second-brain"]:::ext
    E_stripe["<b>Stripe</b><br/>api.stripe.com/v1/charges · /v1/balance"]:::ext
    E_retell["<b>Retell AI</b><br/>api.retellai.com/get-agent/:id"]:::ext
    E_site["<b>brandedandflow.com</b><br/>/sitemap.xml · /robots.txt (HEAD probe)"]:::ext
    E_git["<b>Git CLI</b><br/>spawned for /intelligence/workspace"]:::ext
  end

  Client --> Routes
  Boot --> LoadTasks --> LoadLI --> LoadMktTodo --> Seed --> StartSched
  StartSched --> AutoGate
  AutoGate -->|enabled| H_runAgent
  AutoGate -.->|default off| StartSched

  R_health -.-> H_runShell
  R_tasks_get & R_tasks_post & R_tasks_patch --> F_tasks
  R_inbox --> AuthGate --> F_tasks

  R_intake_schema --> RootGate --> F_questionnaire
  R_intake_clients --> RootGate --> F_clients
  R_intake_status & R_intake_submit --> H_runMcp --> RootGate --> F_mcps

  R_li_get & R_li_post --> F_li

  R_auto_list --> H_mcpAuto & H_n8nWF
  H_mcpAuto --> KeysGate --> E_MCP
  H_n8nWF --> KeysGate --> E_n8n
  H_n8nExec --> E_n8n

  R_auto_run --> KeysGate --> E_MCP

  R_ag_status --> H_telem --> RootGate --> F_status
  R_ag_run --> ConcurrencyGate --> H_runAgent --> RootGate --> F_agents
  H_runAgent -.-> F_status

  R_systems --> KeysGate

  R_mb --> E_MCP
  R_mb --> E_n8n
  R_mb --> E_air

  R_int_plans --> H_planRead --> RootGate --> F_plans
  R_int_updates --> H_n8nWF & H_n8nExec & H_research
  H_research --> RootGate --> F_research
  R_int_market --> H_websiteSnap
  H_websiteSnap --> E_site & H_research & H_marketState
  H_marketState --> RootGate --> F_mktData
  R_int_market -.-> F_salesLeads

  R_int_workspace --> H_runShell --> E_git

  R_int_mktg --> H_n8nWF & H_n8nExec & H_telem & H_marketState
  R_int_mktg --> H_iq

  R_int_sales --> H_telem
  R_int_sales --> F_salesLeads
  R_int_sales --> KeysGate --> E_air
  R_int_sales --> H_iq

  R_int_fin --> KeysGate --> E_stripe

  R_int_comm --> E_MCP
  R_int_comm --> E_retell
  R_int_comm --> E_air

  R_int_clients --> E_air

  R_2brain_get --> E_air
  R_2brain_post --> E_n8nHook
```

---

## Diagram 2 — Morning load (Hub UI hits `/morning-brief`)

```mermaid
sequenceDiagram
  autonumber
  participant UI as Hub UI (DailyDashboard)
  participant API as hub-api · /morning-brief (index.js:2559)
  participant MCP as MCP server /health
  participant Self as Self /health (localhost:PORT)
  participant N8 as n8n /healthz + /api/v1/executions
  participant AIR as Airtable master leads
  participant TASKS as in-memory tasks[]
  participant ATT as needsAttention[] (built inline)

  UI->>API: GET /morning-brief
  API->>API: systemsLive = 0, systemsTotal = 3
  par 3 parallel health pings · 5s timeout each
    API->>MCP: GET /health (AbortSignal.timeout 5000)
    MCP-->>API: 200 OK or timeout
    Note over API,MCP: timeout → push "MCP is down" to needsAttention
  and
    API->>Self: GET http://localhost:PORT/health
    Self-->>API: always 200 from same process
  and
    API->>N8: GET /healthz (5s)
    N8-->>API: 200 or timeout
  end
  alt N8N_URL + N8N_API_KEY set
    API->>N8: GET /api/v1/executions?limit=50 (8s)
    N8-->>API: { data: [exec, …] }
    API->>API: filter where startedAt ≥ midnight local
    Note right of API: success = exec.finished && !exec.stoppedAt<br/>error   = exec.stoppedAt OR (!finished && startedAt)
    Note right of API: silent fail · empty try/catch swallows network err (line 2606)
  end
  API->>TASKS: pendingTasks = tasks.filter(!t.done)
  Note right of API: ⚠ field-name bug — POST /tasks sets t.completed, not t.done<br/>(tasks created via /tasks always count as "pending")
  API->>TASKS: overdueTasks = !t.done && t.date < today
  Note right of API: ⚠ field-name bug — tasks use t.dueDate, not t.date<br/>(always 0 overdue here)
  alt AIRTABLE_PERSONAL_ACCESS_TOKEN set
    API->>AIR: GET /v0/<base>/<leadsTable>?filterByFormula=IS_AFTER({Created Date},…)
    AIR-->>API: { records: [...] }
    API->>API: overnightLeads = records.length
  end
  API->>ATT: assemble: ["MCP down", "n8n returned 502", "X overdue tasks", …]
  API-->>UI: { ok, signal, severity, data: { overnightRuns, pendingTasks, overdueTasks, systemsLive, systemsTotal, overnightLeads, needsAttention } }
  Note over UI,API: refetchInterval = 60s from useDashboardData.ts
```

---

## Diagram 3 — Critical path: "agent run from Hub UI · POST /agents/run"

```mermaid
flowchart LR
  classDef ok fill:#1f3a32,stroke:#9ece6a,color:#cdd6f4
  classDef warn fill:#3a2f1e,stroke:#e0af68,color:#cdd6f4
  classDef bad fill:#52262e,stroke:#f7768e,color:#cdd6f4
  classDef gate fill:#1a1b26,stroke:#f7768e,stroke-width:2px,color:#f7768e

  Click([User clicks Run on AgentControl]):::ok
  Validate{agentId in<br/>{administration, finance, marketing,<br/>operations, sales, all}?}:::gate
  Concurrency{activeAgentRun<br/>null?}:::gate
  Lock["Set activeAgentRun<br/>{ agentId, source:'manual', startedAt }"]:::ok
  Spawn["spawn(node, REPO_ROOT/business-os/&lt;dept&gt;/run.js)<br/>cwd=REPO_ROOT · timeout 8 min"]:::ok
  PathBad["<b>ENOENT</b> — REPO_ROOT is above the repo on Render<br/>business-os/&lt;dept&gt;/run.js not found"]:::bad
  Wait["await close · capture stdout + stderr"]:::ok
  Status["readJsonFileSafe(REPO_ROOT/hub/outputs/company/&lt;dept&gt;/status.json)"]:::ok
  StatusBad["status file at wrong root → returns null<br/>resp severity becomes 'ok' if exit code 0"]:::warn
  Return["Build { ok, message, results: [{ id, name, ok, exitCode, durationMs, severity, signal }] }"]:::ok
  ReleaseLock["activeAgentRun = null<br/>(finally block)"]:::ok
  Caller["Hub UI re-fetches /agents/status<br/>(refetchInterval 15s)"]:::ok
  Reject400["400 Unknown agentId"]:::warn
  Reject409["409 An agent run is already in progress"]:::warn

  Click --> Validate
  Validate -->|no| Reject400
  Validate -->|yes| Concurrency
  Concurrency -->|busy| Reject409
  Concurrency -->|free| Lock
  Lock --> Spawn
  Spawn -->|ENOENT or non-zero exit| PathBad
  Spawn -->|spawn ok| Wait
  Wait --> Status
  Status -->|file missing| StatusBad
  Status -->|file present| Return
  PathBad --> Return
  StatusBad --> Return
  Return --> ReleaseLock --> Caller
```

Annotations:
- **Concurrency lock** (`index.js:803-812`, `activeAgentRun` module-level): single lock for the whole process. Any second caller — manual OR scheduler — gets 409 until the first run resolves.
- **Timeout** (`AGENT_RUN_TIMEOUT_MS`, default 480s = 8 min, `index.js:63`): `child.kill("SIGTERM")` fires; result returns `timedOut: true, severity: "error"`.
- **`/agents/run` body**: `{ agentId: "sales" | "marketing" | "administration" | "finance" | "operations" | "all" }`. Default = `"all"`.
- **Status file is authoritative for ok-ness**: even on exit code 0, if `status.ok === false`, the result's `ok` flag flips to false.

---

## Where this can break

### Path-root bug (the loud one)
`index.js:18` defines `const REPO_ROOT = path.resolve(__dirname, "../../..")`. From `hub/hub-api/index.js`, that resolves to the **parent directory of the repo**, not the repo root. The actual repo root is `ROOT_DIR` (`../..`, `index.js:17`).

On Render, where `rootDir = hub/hub-api` means only that subtree is deployed, both `ROOT_DIR` and `REPO_ROOT` resolve to directories that do not contain the rest of the brandedflow-v2 source. Every endpoint that touches files under those roots silently degrades:

| Endpoint                             | What was supposed to happen                       | What actually happens on Render |
| ------------------------------------ | ------------------------------------------------- | ------------------------------- |
| `GET /intake/schema`                 | Read `client-delivery/factory/...questionnaire-schema.json` | 500 — file not found |
| `GET /intake/clients`                | Walk `clients/<slug>/client-profile.json`         | Returns `{ clients: [] }` (existsSync fails) |
| `GET /intake/status/:id`             | `require('4-automate/mcps/validate-onboarding')`  | Throws — folder name is now `_platform/mcps/` |
| `POST /intake/submit`                | `require('4-automate/mcps/submit-client-questionnaire')` | Same — wrong folder name |
| `GET /agents/status`                 | Read 5 status.json files                          | All show `hasStatus: false`, `signal: "No status yet"` |
| `POST /agents/run`                   | Spawn `business-os/<dept>/run.js`                 | Child exits non-zero (ENOENT); response says "Failed" |
| `GET /intelligence/plans`            | Read sales plan text                              | `summary: "Plan text file not found."` |
| `GET /intelligence/marketing`        | Read calendar / signals / blog-posts JSON         | Empty queues, "No marketing workflows have run recently" |
| `GET /intelligence/market-landscape` | Read research files + sales leads + marketing state | `competitiveAnalysis: { researchCount: 0 }`, `newLeads24h: 0` (HTTP parts still work) |
| `GET /intelligence/sales`            | Local cache fallback when Airtable down           | Local file never loaded — pipeline goes empty if Airtable also fails |
| `GET /intelligence/workspace`        | git status / git log                              | Throws — Render runtime has no git repo at `cwd` |
| `GET /intelligence/updates`          | `getRecentResearchFiles(12)`                      | Returns `[]` |

Even the env-var fallback paths (`HUB_DATA_DIR`) work for `tasks.json` and `linkedin-drafts.json` because they default to `__dirname/data`, which IS deployed. Those endpoints are healthy.

This single bug explains why the Hub UI sometimes "looks live" (the Airtable / Stripe / Retell / n8n-HTTP cards) while the Daily Dashboard's agent grid and intake screens look empty.

### `/morning-brief` field-name mismatches (`index.js:2611-2613`)
```js
pendingTasks = tasks.filter((t) => !t.done).length;
overdueTasks = tasks.filter((t) => !t.done && t.date && t.date < today).length;
```
But tasks created via `POST /tasks` (`index.js:1445-1456`) use `completed: false, dueDate: …`. There is no `done` field; there is no `date` field. So:
- Every task counts as pending (`!t.done` is true forever).
- `overdueTasks` is always 0 (`t.date` is undefined).

`/intelligence/communication` does it correctly (`!task.completed`, `task.completed || task.done`, `index.js:2526-2531`).

### Required credentials (per Render env group `BrandedFlow_Environment_Group`)
| External | Env vars | Used by |
| --- | --- | --- |
| MCP server | `MCP_SERVER_URL` (default `brandedflow.onrender.com`), `MCP_API_KEYS` | `/automations`, `/automations/run`, `/intelligence/communication`, `/morning-brief` |
| n8n REST API | `N8N_URL`, `N8N_API_KEY` | `/automations`, `/morning-brief`, `/intelligence/updates`, `/intelligence/marketing`, `/systems` |
| n8n capture webhook | `N8N_CAPTURE_WEBHOOK_URL` | `/second-brain/capture` |
| Airtable | `AIRTABLE_PERSONAL_ACCESS_TOKEN` (or `AIRTABLE_BROAD_PERSONAL_ACCESS_TOKEN` or `AIRTABLE_API_KEY`), `AIRTABLE_MASTER_BASE_ID` (default `appYXzdeB0MUlwqFN`), `AIRTABLE_LEADS_TABLE` (default `tblgBfPe1cOgwnQHr`), `SECOND_BRAIN_BASE_ID`, `SECOND_BRAIN_TABLE_ID` | `/intelligence/sales`, `/intelligence/clients`, `/intelligence/communication`, `/second-brain`, `/morning-brief`, `/intelligence/market-landscape` |
| Stripe | `STRIPE_SECRET_KEY` | `/intelligence/financial` |
| Retell | `RETELL_API_KEY`, `RETELL_AGENT_ID` (or `RETELL_VOICE_AGENT_ID`) | `/intelligence/communication`, `/systems` |
| Email systems-check | `RESEND_API_KEY` or `SENDGRID_API_KEY` | `/systems` (presence only — no actual call) |
| SMS systems-check | `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_PHONE` or `RETELL_FROM_NUMBER` | `/systems` (presence only) |
| Website probe | `BRANDEDFLOW_SITE_URL` (default `https://www.brandedandflow.com`) | `/intelligence/market-landscape` |
| Write auth | `HUB_WRITE_KEYS` (or falls back to `HUB_WRITE_KEY`, `MCP_API_KEYS`, `N8N_API_KEY`) | `POST /inbox/tasks`, `POST /inbox/task` |

### Silent-fail points
- `index.js:262-269` `readJsonFileSafe()` swallows every error and returns `null`. Used everywhere — most missing-file conditions surface as empty arrays downstream.
- `index.js:985-987` `fetchMcpAutomations()` returns `{ items: [], error: e.message }` on any throw. `/automations` shows an MCP error string but does not 5xx.
- `index.js:1019-1021` and `1037-1040` `fetchN8nWorkflows()` / `fetchN8nExecutions()` same shape — silent on net failure.
- `index.js:2606` `try { … } catch {}` (empty catch) in `/morning-brief` swallows the n8n overnight-runs query. If n8n is down `overnightRuns` stays `{success:0,error:0,total:0}` — looks healthy.
- `index.js:2632` same empty catch around Airtable overnight-leads. `overnightLeads` always 0 on Airtable error.
- `index.js:2438-2441`, `2461-2463`, `2489-2492` `/intelligence/communication` logs warnings but returns 200 with `_errors` populated. UI ignores `_errors` unless it reads them explicitly.
- `index.js:1396` empty catch when parsing `client-profile.json` — silently fails to read `business_name` and `stage`.
- `index.js:711` `getAgentTelemetry` returns `ok: true, signal: "No status yet"` when the status file is missing. Distinguishing "agent never ran" from "agent file missing because of path bug" is impossible from the response.
- `index.js:2603` `overnightRuns.error` counts `(!e.finished && e.startedAt)` — a still-running execution counts as an error.

### Decision gates / feature flags
- **`AGENT_AUTORUN_ENABLED`** (`index.js:64`, default `"false"`). Off → scheduler does nothing. Most likely "the agent didn't run on schedule" gate.
- **`AGENT_AUTORUN_TARGETS`** (default `"sales,marketing"`). Only these agents get scheduled even if autorun is enabled.
- **`AGENT_AUTORUN_*_MINUTES`** (per-agent override, default 180, minimum 5).
- **`AGENT_AUTORUN_RUN_ON_START`** (default `"true"`). Boots a one-time staggered run on startup.
- **`activeAgentRun` lock** — single-flight. Two simultaneous run requests → 409 on the second.
- **Inbox write key** — if `HUB_WRITE_KEYS` is set and the caller doesn't supply a matching `X-HUB-KEY` or `Bearer`, 401. If `HUB_WRITE_KEYS` is **empty**, all writes are accepted. Forgetting to set it = open inbox endpoint.
- **`n8n_workflow` short-circuit in `/automations/run`** (`index.js:1583-1591`): n8n IDs return 400 with an editor URL instead of running. By design, but easy to mistake for "the button is broken."
- **`NODE_ENV !== "test"`** start gate (`index.js:2745`): only auto-starts the listener outside tests. Tests can import helpers without booting.

### Files that, if missing or malformed, crash the boot or kill an endpoint
- `data/tasks.json` — read on boot. Parse error logs a warning and resets to `[]`; not fatal, but every task is gone.
- `data/linkedin-drafts.json` — same shape, same risk.
- `package.json` (deps `express`, `cors`) — `npm install` is the only thing standing between this file and `Cannot find module 'express'`.
- All the `REPO_ROOT/…` and `ROOT_DIR/…` paths above — see the table in the path-root bug section.

---

## Legend

| Color / shape           | What it means                                                                            |
| ----------------------- | ---------------------------------------------------------------------------------------- |
| 🟦 Blue fill             | HTTP route (Express handler)                                                              |
| 🟪 Purple fill           | Node script — boot path, scheduler, child-process spawn                                   |
| 🟩 Green fill            | Helper / lib function inside index.js (no separate module)                                |
| 🟫 Tan fill              | Data file (JSON, plan text, status file, client profile)                                  |
| 🟥 Red fill              | External service (Airtable, Stripe, Retell, MCP, n8n, website, git CLI)                  |
| 🔶 Diamond (red border)  | Decision gate — env var, feature flag, auth, concurrency lock, path-root                 |
| ⬜ Dashed border        | Endpoint or path that silently degrades because the deployed file root doesn't match the code |
| Solid arrow →           | Live runtime call (HTTP, file I/O, child spawn)                                           |
| Dashed arrow ⤳          | Boot-time read or "should be" connection that the path bug breaks                         |

---

## Quick re-verify

- Full route list: `rg "^app\.(get|post|patch|delete)\(" hub/hub-api/index.js`
- Every external HTTP call: `rg "fetch\(" hub/hub-api/index.js`
- Every env var read: `rg "process\.env\." hub/hub-api/index.js | sort -u`
- Confirm path-root resolves above the repo: `node -e 'console.log(require("path").resolve("hub/hub-api", "../../.."))'`
- Confirm field-name bug: `rg "t\.done|t\.date\b" hub/hub-api/index.js`
