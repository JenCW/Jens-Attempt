# business-os services

Generated: 2026-05-21

Map of every service in `business-os/` — the agents that run Jen's own company. Shows local runners, deployed APIs, scheduled crons, external integrations, and where each dept writes its status.

```mermaid
flowchart LR
    %% ============ Orchestrator ============
    subgraph ORCH["business-os/"]
      RUNALL["run-all.js<br/>(local orchestrator)"]
    end

    %% ============ Department agents ============
    subgraph DEPTS["Department agents (run.js)"]
      ADMIN["administration/<br/>run.js"]
      FIN["finance/<br/>run.js"]
      MKT["marketing/<br/>run.js + run-daily.js"]
      OPS["operations/<br/>run.js"]
      SALES["sales/<br/>run.js"]
    end

    RUNALL --> ADMIN
    RUNALL --> FIN
    RUNALL --> MKT
    RUNALL --> OPS
    RUNALL --> SALES

    %% ============ Deployed services on Render ============
    subgraph RENDER["Render (always-on web + cron)"]
      MKTAPI["marketing-agent-api<br/>(web, Express)"]
      MKTCRON["business-os-marketing-daily<br/>(cron 13:00 UTC)"]
      SALESAPI["sales-agent-api<br/>(web, Express)"]
      SALESCRON["business-os-sales-cron<br/>(cron 15:00 UTC)"]
      PROPAPP["sales/proposals-app<br/>(api + app)"]
    end

    MKT -.deployed as.-> MKTAPI
    MKT -.daily.-> MKTCRON
    MKTCRON --> MKTAPI
    SALES -.deployed as.-> SALESAPI
    SALES -.daily.-> SALESCRON
    SALESCRON --> SALESAPI

    %% ============ Per-dept shared pieces ============
    subgraph SHARED["Per-dept folders (each has)"]
      DIRS["directive.md<br/>skill.md<br/>skills/<br/>validators/<br/>writeback/"]
    end

    ADMIN -.uses.-> DIRS
    FIN -.uses.-> DIRS
    MKT -.uses.-> DIRS
    OPS -.uses.-> DIRS
    SALES -.uses.-> DIRS

    %% ============ Status output sink ============
    subgraph HUBOUT["hub/outputs/company/"]
      OUTCOMM["communication/status.json"]
      OUTFIN["finance/status.json"]
      OUTMKT["marketing/status.json"]
      OUTOPS["operations/status.json"]
      OUTSALES["sales/status.json"]
      OUTAGG["business-os/status.json<br/>(aggregate)"]
    end

    ADMIN --> OUTCOMM
    FIN --> OUTFIN
    MKT --> OUTMKT
    OPS --> OUTOPS
    SALES --> OUTSALES
    RUNALL --> OUTAGG

    %% ============ Hub consumers ============
    subgraph HUB["hub/"]
      HUBUI["hub/app (Vite/React UI)"]
      HUBAPI["hub/hub-api"]
    end

    OUTCOMM --> HUBAPI
    OUTFIN --> HUBAPI
    OUTMKT --> HUBAPI
    OUTOPS --> HUBAPI
    OUTSALES --> HUBAPI
    OUTAGG --> HUBAPI
    HUBAPI --> HUBUI

    %% ============ External integrations ============
    subgraph EXT["External systems"]
      LLM["Anthropic<br/>(LLM)"]
      AIRTABLE["Airtable<br/>appYXzdeB0MUlwqFN<br/>(CRM)"]
      STRIPE["Stripe<br/>(revenue)"]
      OUTLOOK["Outlook<br/>(inbox + calendar)"]
      BFSIG["BF-Signal<br/>bf-context-stream<br/>(memory)"]
      LI["LinkedIn"]
      TW["Twitter/X"]
      META["Meta (FB/IG)"]
      APIFY["Apify<br/>(scraping)"]
      INST["Instantly<br/>(cold email)"]
      N8N["n8n-automation<br/>(workflows)"]
      MCP["brandedflow MCP<br/>(execution runtime)"]
    end

    %% Cross-cutting LLM use
    ADMIN --> LLM
    FIN --> LLM
    MKT --> LLM
    OPS --> LLM
    SALES --> LLM
    MKTAPI --> LLM
    SALESAPI --> LLM

    %% Dept-specific externals
    ADMIN --> OUTLOOK
    ADMIN --> AIRTABLE
    FIN --> STRIPE
    FIN --> AIRTABLE
    MKT --> LI
    MKT --> TW
    MKT --> META
    MKT --> AIRTABLE
    OPS --> N8N
    OPS --> MCP
    SALES --> AIRTABLE
    SALESAPI --> APIFY
    SALESAPI --> INST
    PROPAPP --> AIRTABLE

    %% Memory writes (writeback + lessons)
    ADMIN --> BFSIG
    FIN --> BFSIG
    MKT --> BFSIG
    OPS --> BFSIG
    SALES --> BFSIG

    %% ============ Styles ============
    classDef agent fill:#1e293b,stroke:#60a5fa,color:#fff
    classDef render fill:#312e81,stroke:#a78bfa,color:#fff
    classDef output fill:#064e3b,stroke:#34d399,color:#fff
    classDef ext fill:#3f1d1d,stroke:#f87171,color:#fff
    classDef hub fill:#422006,stroke:#fbbf24,color:#fff

    class ADMIN,FIN,MKT,OPS,SALES,RUNALL agent
    class MKTAPI,MKTCRON,SALESAPI,SALESCRON,PROPAPP render
    class OUTCOMM,OUTFIN,OUTMKT,OUTOPS,OUTSALES,OUTAGG output
    class LLM,AIRTABLE,STRIPE,OUTLOOK,BFSIG,LI,TW,META,APIFY,INST,N8N,MCP ext
    class HUBUI,HUBAPI hub
```

## Quick legend

- **Blue boxes** = department agents (local `run.js` scripts).
- **Purple boxes** = services deployed on Render (always-on APIs + scheduled crons).
- **Green boxes** = `status.json` files — the contract every dept writes.
- **Yellow boxes** = Hub UI + API that consumes the status files.
- **Red boxes** = external systems (LLM, CRM, payments, channels, memory).

## How a daily run flows

1. Cron (or `node run-all.js`) kicks off a dept.
2. Dept's `run.js` loads its `directive.md` + `skill.md`, calls Anthropic for any LLM step, hits external systems through `writeback/`.
3. Validators run before any irreversible action.
4. Dept writes `hub/outputs/company/<dept>/status.json`.
5. `run-all.js` aggregates into `business-os/status.json`.
6. Hub API serves the JSON to the Hub UI for Jen to scan.
