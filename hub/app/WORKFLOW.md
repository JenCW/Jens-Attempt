# hub/app — workflow diagram

> Single-page React app (Vite + TanStack Query + Tailwind + framer-motion).
> Lives at `hub.brandedandflow.com`. Entry = `src/main.tsx` → `App.tsx`.
> Active home view = `DailyDashboard` (8 cards). Legacy `MorningBrief` still reachable at hash `#morning-brief`.
> Talks to four Render APIs: **hub-api** (most traffic), **sales-agent-api**, **marketing-agent-api**, **proposals-app-api**.

Generated 2026-05-23 from a full read of `src/`, `vite.config.ts`, `netlify.toml`, `package.json`.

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

  Browser([User opens hub.brandedandflow.com]):::route

  subgraph Edge[Netlify edge · netlify.toml]
    Catchall["SPA catch-all<br/><code>/* → /index.html 200</code>"]:::route
    IgnoreGate{{"<b>Deploy skip rule</b><br/>git diff --quiet HEAD^ HEAD -- hub/app/<br/><i>(if no hub/app change → no deploy)</i>"}}:::gate
  end

  subgraph Boot[Browser boot · src/]
    Index["index.html · loads /src/main.tsx"]:::route
    Main["main.tsx · mounts QueryClient + App"]:::script
    AppShell["App.tsx · hash router + sidebar<br/>activeSection from window.location.hash"]:::script
  end

  subgraph Pages[Pages · src/pages]
    Daily["DailyDashboard.tsx · default<br/>8 cards"]:::script
    LegacyMB["MorningBrief.tsx · #morning-brief only<br/><i>legacy composite</i>"]:::script
    SalesPgs["sales/* · 7 pages"]:::script
    MktgPgs["marketing/* · 7 pages"]:::script
    FinPgs["finance/* · 5 pages<br/>(4 are placeholders)"]:::script
    CommPgs["comms/* · 4 pages"]:::script
    Tasks["Tasks.tsx · wraps TaskList"]:::script
    Onboarding["Onboarding.tsx · client list"]:::script
    Questionnaire["Questionnaire.tsx · wraps DiscoveryQuestionnaire"]:::script
    Proposals["proposals/Dashboard.tsx"]:::script
    AgentsPg["AgentsRuns.tsx · wraps SystemsStatus + AgentControl + Automations"]:::script
    Market["Market.tsx · placeholder"]:::unwired
    Website["Website.tsx · placeholder"]:::unwired
    Offerings["Offerings.tsx · placeholder"]:::unwired
  end

  subgraph DailyCards[Daily Dashboard cards · src/components/daily-dashboard]
    TopMetric["TopMetricRibbon · real"]:::script
    CommFeed["CommFeedCard · MOCK"]:::unwired
    ActionPipe["ActionPipelineCard · MOCK"]:::unwired
    CalWeek["CalendarWeekCard · MOCK"]:::unwired
    TriagedE["TriagedEmailsCard · real"]:::script
    Receptionist["ReceptionistLogCard · MOCK"]:::unwired
    MarketingCard["MarketingCard · real"]:::script
    SalesCard["SalesCard · real"]:::script
  end

  subgraph Hooks[Data hooks · src/hooks + src/lib]
    UseDash["useDashboardData.ts<br/>useMorningBrief / useSalesOps / useMarketingOps / useCommIntel"]:::helper
    LibApi["lib/api.ts<br/>fetchApi → VITE_HUB_API_URL or /api fallback"]:::helper
    LibMktg["lib/marketing-api.ts<br/>marketingApi → VITE_MARKETING_API_URL"]:::helper
    LibSales["lib/sales-api.ts<br/>salesApi → VITE_SALES_API_URL"]:::helper
    LibProp["lib/proposals-api.ts<br/>proposalsApi → VITE_PROPOSALS_API_URL + X-Admin-Key"]:::helper
    MktgAgentApi["components/marketing-agent/api.ts<br/>second marketing client"]:::helper
  end

  subgraph MockData[Mock data file · src/data/dashboard-mock.ts]
    MockJSON[("commFeed · actionPipeline · calendarWeek · receptionistLog · triagedEmails · followUps · flywheel · legacyLoopWeek · repoActivity")]:::data
  end

  EnvGate{{"<b>Env-var gate</b><br/>VITE_HUB_API_URL set?<br/>VITE_SALES_API_URL matches Render slug?<br/>VITE_PROPOSALS_ADMIN_KEY present?"}}:::gate

  subgraph Backends[Render services]
    HubApi["<b>hub-api</b><br/>brandedflow-hub-api.onrender.com<br/>(rootDir hub/hub-api)"]:::ext
    SalesApi["<b>sales-agent-api</b><br/>sales-agent-api-usdl.onrender.com<br/><i>lib default = sales-agent-api.onrender.com (DEAD)</i>"]:::ext
    MktgApi["<b>marketing-agent-api</b><br/>marketing-agent-api.onrender.com"]:::ext
    PropApi["<b>proposals-app-api</b><br/>proposals-app-api.onrender.com"]:::ext
    NetlifyFn["<b>Netlify function</b><br/>/questionnaire-generate"]:::ext
  end

  subgraph DeepLinks[External deep-links · no API call]
    GCal["Google Calendar"]:::ext
    Outlook["Outlook web"]:::ext
    Stripe["Stripe dashboard"]:::ext
    Retell["Retell AI dashboard"]:::ext
    GitHub["GitHub repo"]:::ext
    Notion["Notion"]:::ext
    PortalProp["proposals-app.netlify.app/admin/:id"]:::ext
  end

  Browser --> Catchall
  Catchall --> IgnoreGate
  IgnoreGate -->|deploy ran| Index
  IgnoreGate -.->|deploy skipped → stale bundle| Index
  Index --> Main --> AppShell
  AppShell --> Daily
  AppShell --> LegacyMB
  AppShell --> SalesPgs
  AppShell --> MktgPgs
  AppShell --> FinPgs
  AppShell --> CommPgs
  AppShell --> Tasks
  AppShell --> Onboarding
  AppShell --> Questionnaire
  AppShell --> Proposals
  AppShell --> AgentsPg
  AppShell --> Market
  AppShell --> Website
  AppShell --> Offerings

  Daily --> TopMetric & CommFeed & ActionPipe & CalWeek & TriagedE & Receptionist & MarketingCard & SalesCard

  TopMetric --> UseDash
  TriagedE --> UseDash
  MarketingCard --> UseDash
  SalesCard --> UseDash
  LegacyMB --> LibApi
  Onboarding --> LibApi
  Tasks --> LibApi
  AgentsPg --> LibApi
  CommPgs --> LibApi
  FinPgs -->|Stripe.tsx only| LibApi

  CommFeed -.-> MockJSON
  ActionPipe -.-> MockJSON
  CalWeek -.-> MockJSON
  Receptionist -.-> MockJSON

  SalesPgs --> LibSales
  MktgPgs --> LibMktg
  MktgPgs --> MktgAgentApi
  Proposals --> LibProp
  Questionnaire -.-> NetlifyFn

  UseDash --> LibApi

  LibApi --> EnvGate
  LibSales --> EnvGate
  LibMktg --> EnvGate
  LibProp --> EnvGate
  MktgAgentApi --> EnvGate

  EnvGate -->|wired| HubApi & SalesApi & MktgApi & PropApi

  HubApi -.->|reads| Outlook
  HubApi -.->|reads| Stripe
  HubApi -.->|reads| Retell
  Proposals -.->|opens detail in new tab| PortalProp
  CalWeek -.->|deep-link only| GCal
  TopMetric -.->|deep-link only| GitHub & Notion
```

---

## Diagram 2 — Morning load (the most common end-to-end run)

```mermaid
sequenceDiagram
  autonumber
  participant U as User browser
  participant N as Netlify edge
  participant V as Vite bundle (index.html + main.tsx)
  participant A as App.tsx (hash router)
  participant D as DailyDashboard.tsx
  participant H as useDashboardData hooks
  participant F as fetchApi (lib/api.ts)
  participant API as hub-api on Render

  U->>N: GET hub.brandedandflow.com
  N->>U: 200 index.html (SPA catch-all)
  Note over N: Deploy-skip rule: netlify.toml ignore=git diff hub/app/
  U->>V: load /src/main.tsx
  V->>V: mount QueryClient (staleTime 30s) + StrictMode
  V->>A: render App
  A->>A: read window.location.hash → "daily"
  A->>D: render DailyDashboard
  par 4 parallel useQuery calls (refetchInterval 60s)
    D->>H: useMorningBrief → key ["morning-brief"]
    H->>F: fetchApi("/morning-brief")
    F->>F: BASE = VITE_HUB_API_URL OR "" + "/api"
    F->>API: GET /morning-brief
    API-->>F: { ok, data: { overnightRuns, pendingTasks, ... } }
  and
    D->>H: useSalesOps → /intelligence/sales
    H->>F: fetchApi("/intelligence/sales")
    F->>API: GET /intelligence/sales
    API-->>F: { data: { leads: [...] } }
  and
    D->>H: useMarketingOps → /intelligence/marketing
    H->>F: fetchApi("/intelligence/marketing")
    F->>API: GET /intelligence/marketing
  and
    D->>H: useCommIntel → /intelligence/communication
    H->>F: fetchApi("/intelligence/communication")
    F->>API: GET /intelligence/communication
  end
  Note over F,API: ⚠ async — any hang here = card stuck on "loading"
  Note over D: 4 of 8 cards (CommFeed, ActionPipeline, CalendarWeek, Receptionist)<br/>do NOT make an API call — read src/data/dashboard-mock.ts at build time
  H-->>D: render cards w/ real data or skeleton
  D-->>A: paint
  A-->>U: visible Daily Dashboard
  loop every 60s
    H->>F: background refetch (all 4 queries)
    F->>API: GET …
  end
```

---

## Diagram 3 — Critical path: "I open the hub, do I see today's real numbers?"

```mermaid
flowchart LR
  classDef ok fill:#1f3a32,stroke:#9ece6a,color:#cdd6f4
  classDef warn fill:#3a2f1e,stroke:#e0af68,color:#cdd6f4
  classDef bad fill:#52262e,stroke:#f7768e,color:#cdd6f4
  classDef gate fill:#1a1b26,stroke:#f7768e,stroke-width:2px,color:#f7768e

  Open([Open hub.brandedandflow.com]):::ok
  Deploy{Deploy actually ran?<br/><i>netlify.toml ignore rule</i>}:::gate
  Bundle["Latest bundle served"]:::ok
  Mount["QueryClient mounts<br/>main.tsx"]:::ok
  Hash{Hash route?}:::gate
  Daily["DailyDashboard.tsx renders"]:::ok
  EnvSet{VITE_HUB_API_URL<br/>set on Netlify?}:::gate
  Fetch["fetchApi GETs<br/>/morning-brief · /intelligence/* · /agents/status"]:::ok
  HubOK{hub-api returns 200?}:::gate
  Render["TopMetricRibbon + TriagedEmails<br/>+ SalesCard + MarketingCard fill"]:::ok
  Mock["CommFeed + ActionPipeline +<br/>CalendarWeek + ReceptionistLog<br/>stay on src/data/dashboard-mock.ts"]:::warn
  StaleBundle["Stale bundle from prior deploy"]:::warn
  ApiBroken["/api/* requests hit Netlify SPA<br/>catch-all → return index.html<br/>(parsed as JSON → throw)"]:::bad
  HubDown["Card shows error or<br/>spinner stuck"]:::bad
  Wrong["User sees an empty/mock dashboard<br/>without knowing it's not live"]:::bad

  Open --> Deploy
  Deploy -->|yes| Bundle
  Deploy -->|no| StaleBundle
  StaleBundle --> Mount
  Bundle --> Mount
  Mount --> Hash
  Hash -->|"#daily / empty"| Daily
  Hash -->|other| Daily
  Daily --> EnvSet
  EnvSet -->|yes| Fetch
  EnvSet -->|no| ApiBroken
  Fetch --> HubOK
  HubOK -->|yes| Render
  HubOK -->|no| HubDown
  Render --> Mock
  Mock --> Wrong
  ApiBroken --> Wrong
  HubDown --> Wrong
```

Annotations:
- **Render** writes: 4 live cards (Top metric ribbon, Triaged emails, Sales card, Marketing card). Depends on `hub-api` returning `{ ok, data }` envelopes.
- **Mock** writes: 4 cards driven entirely by `src/data/dashboard-mock.ts` — no API, no env var, no failure mode beyond "the file is out of date." Comm feed, action pipeline, calendar week, receptionist log.
- **ApiBroken** path is the silent killer: in prod, `/api/*` is not proxied by `netlify.toml`. The SPA catch-all (`/* → /index.html 200`) eats it. `fetchApi` reads the HTML, fails JSON parse, throws — every card flips to its `isError` branch.

---

## Where this can break

### Credentials / env vars (Netlify site env)
- **`VITE_HUB_API_URL`** — required in prod. Without it `lib/api.ts:6` builds URLs as `/api${path}`, which Netlify will serve as `index.html` (SPA catch-all). Every Hub-API-backed card silently fails JSON parse.
- **`VITE_SALES_API_URL`** — default in `lib/sales-api.ts:7` is `https://sales-agent-api.onrender.com`. `docs/current-state.md` line 38 says the **live URL is `sales-agent-api-usdl.onrender.com`** and the legacy one is **dead**. If this env var is not set on Netlify, every sales page (Dashboard, ICP, Pipeline, Approval Queue, Composer, Analytics, Connect) calls a dead host.
- **`VITE_MARKETING_API_URL`** — `lib/marketing-api.ts:7` defaults to `https://marketing-agent-api.onrender.com` in prod; that one is correct per current-state. Override only needed if Render slug changes.
- **`VITE_PROPOSALS_API_URL`** + **`VITE_PROPOSALS_ADMIN_KEY`** — `lib/proposals-api.ts:4-12`. The key gets sent as `X-Admin-Key`. Missing key → 401 on `/admin/documents`. The proposals dashboard then shows "Failed to load documents: …".
- **`VITE_PROPOSALS_PUBLIC_URL`** — `lib/proposals-api.ts:28`. Defaults to `https://proposals-app.netlify.app`. Used only for the "Open in editor" link; not load-bearing.
- **Two marketing API clients exist** — `src/lib/marketing-api.ts` (used by pages/marketing) and `src/components/marketing-agent/api.ts` (used by the marketing-agent sub-app). Both read `VITE_MARKETING_API_URL`. Easy to forget one when changing the env var name.

### Silent-fail points (errors swallowed in code)
- `src/pages/sales/Dashboard.tsx:64-66` — `salesApi(...).catch(() => null)` on all three KPI calls. If `sales-agent-api` is down or wrong-host, the page renders blank KPIs with no error message.
- `src/pages/sales/Pipeline.tsx:120` — `.catch(() => setLoading(false))`. Pipeline shows empty columns silently.
- `src/pages/sales/Connect.tsx:140` and `:156` — bare `catch { /* ignore */ }`. Channels list goes blank silently; "Refresh status" button silently no-ops.
- `src/pages/marketing/Strategy.tsx:66-69` — `.catch(() => null)`. Strategy doc + AI recommendations both swallow errors.
- `src/components/SystemsStatus.tsx:67-93` — if `/systems` returns nothing AND `/automations` returns names, the page **infers connection state by string-matching automation names** (`has("email")`, `has("retell")`). False positives are possible if any automation has those substrings.
- `src/components/CommunicationIntelligence.tsx:38-40` and `src/components/SystemsStatus.tsx:42` — `window.open("/api/...")` opens a new tab. In prod without `VITE_HUB_API_URL` proxying, this opens `index.html` rendered as a popup. User sees "success" (new tab opened) but the URL is wrong.

### Decision gates
- **Netlify deploy-skip rule** (`netlify.toml:4`): `ignore = "git diff --quiet HEAD^ HEAD -- hub/app/"`. If the most recent commit doesn't touch `hub/app/`, Netlify skips the build. Fix that lands in `tailwind.config.js` only? Won't deploy unless something inside `hub/app/` is also touched. This IS the most likely "the deploy didn't take" gate.
- **`activeSection` hash router** (`App.tsx:155-168`): only renders if hash matches a known `NAV_LINKS.id`. Typo in a `#` link → blank main pane (the section block is never rendered, so the header from `App.tsx:236` still shows).
- **4-vs-4 split in Daily Dashboard cards**: there is no flag toggling mock vs real. Real-data cards import from `useDashboardData.ts`; mock-data cards import from `@/data/dashboard-mock.ts`. Swapping a card to real requires a code change + new hub-api endpoint.
- **`MorningBrief.tsx` vs `DailyDashboard.tsx`**: both exist, both call `/morning-brief`. The legacy one is reachable only at hash `#morning-brief` (`App.tsx:318-338`). Don't edit the legacy one expecting Daily Dashboard to change.
- **`StrictMode` in dev** (`main.tsx:17`) double-invokes effects. Any side effect inside a `useEffect` runs twice locally. Real bug surface only if a hook isn't idempotent (none observed in current code).

### Files that, if missing or malformed, break the run
- **`src/data/dashboard-mock.ts`** — 4 of 8 Daily Dashboard cards break (Comm feed, Action pipeline, Calendar week, Receptionist log). Tailwind build doesn't catch this; runtime crash on render.
- **`vite.config.ts`** — `server.proxy['/api']` (line 17-22) is the only thing routing `/api/*` to `localhost:4001` (or `VITE_HUB_API_URL`) in dev. Without it, dev = same prod failure mode.
- **`netlify.toml`** — drop the SPA catch-all and the `#`-based router breaks every non-root URL.
- **`tailwind.config.js` + `src/index.css`** — operator-mode tokens (`brand-teal`, `op-card`, JetBrains Mono, `tracking-eyebrow`) are pulled in by every Daily Dashboard primitive. Missing tokens = unstyled cards. (Tokens just landed 2026-05-21 — verified by Jen via `vite build` clean.)
- **`src/lib/api.ts`** — every Hub-API page depends on it. No fallback path.

### Lower-priority but worth flagging
- `src/pages/marketing/Strategy.tsx:50-55` hardcodes a `MOCK_TRENDS` object for the 7-day engagement chart. Looks live; it isn't.
- `src/pages/Market.tsx`, `Website.tsx`, `Offerings.tsx` are scaffold-only — they say "Phase 5 placeholder" in the body, but a casual visitor wouldn't notice.
- 4 of 5 finance pages (`ArAp`, `Invoices`, `Overview`, `Churn`) are placeholders. Only `Stripe.tsx` calls `/intelligence/financial`.

---

## Legend

| Color / shape       | What it means                                                                  |
| ------------------- | ------------------------------------------------------------------------------ |
| 🟦 Blue fill         | HTTP-served route or top-level web entry (Netlify, browser, SPA shell)         |
| 🟪 Purple fill       | Node/React script — runs in the browser bundle                                 |
| 🟩 Green fill        | Helper module / data hook (does not own state, wraps fetch)                    |
| 🟫 Tan fill          | Data file (JSON, mock data, build-time constants)                              |
| 🟥 Red fill          | External service or API the hub calls or links out to                          |
| 🔶 Diamond (red border) | Decision gate — env var, feature flag, deploy-skip, or routing branch |
| ⬜ Dashed border    | Unwired, placeholder, mock-data card, or not-yet-built — do not assume live    |
| Solid arrow →       | Live runtime data flow                                                          |
| Dashed arrow ⤳      | Read at build time, opened in new tab, or background data the hub doesn't own  |

---

## Quick re-verify

- See real-vs-mock card list: `rg "from \"@/data/dashboard-mock\"" hub/app/src`
- See every API endpoint: `rg "fetchApi\(|salesApi\(|marketingApi\(|proposalsApi\(" hub/app/src --type ts --type tsx`
- See every env var: `rg "import\.meta\.env" hub/app/src`
- Check the Netlify deploy-skip rule: `head -5 hub/app/netlify.toml`
