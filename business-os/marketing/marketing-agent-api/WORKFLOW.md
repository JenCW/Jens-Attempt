# marketing-agent-api — workflow diagram

Express service + daily Render cron. Drives the marketing room:
signal scan → synthesis → calendar/queue → approval → publish.

## End-to-end flow

```mermaid
flowchart TD
    %% ─── Triggers ───────────────────────────────
    Cron["Render cron<br/>0 13 * * * UTC<br/>(business-os-marketing-daily)"]:::trigger
    Hub["Hub UI / Jen<br/>(manual calls)"]:::trigger
    Daily["run-daily.js<br/>(marketing/run-daily.js)"]:::script

    Cron --> Daily
    Hub --> API

    %% ─── API surface ────────────────────────────
    subgraph API["marketing-agent-api  (Express, index.js)"]
        direction TB
        Autonomy["/autonomy/*<br/>status · go-live · pause · heartbeat"]:::route
        Radar["/radar/*<br/>scan · synthesize · signals · log"]:::route
        Strategy["/strategy/*<br/>run · recommendations"]:::route
        Calendar["/calendar · /calendar/generate"]:::route
        Queue["/queue · /queue/generate<br/>PATCH /queue/:id<br/>POST /queue/:id/publish"]:::route
        Composer["/composer/generate"]:::route
        Inputs["/inputs/*<br/>text · youtube · video · video/publish"]:::route
        Blog["/blog · /blog/:slug"]:::route
        Approvals["/approvals/:id"]:::route
        Accounts["/accounts · /auth/:platform/*"]:::route
        Analytics["/analytics · /kpis · /agents/status"]:::route
        Health["/health"]:::route
    end

    Daily -->|GET| Autonomy
    Daily -->|POST scan| Radar
    Daily -->|POST synthesize| Radar
    Daily -->|POST Mon checkin| Strategy
    Daily -->|POST heartbeat| Autonomy

    %% ─── Lib layer ──────────────────────────────
    subgraph Lib["lib/  (domain modules)"]
        direction TB
        SigAgg["signal-aggregator.js"]:::lib
        Synth["synthesis.js"]:::lib
        Playbooks["playbooks.js"]:::lib
        ContentModel["content-model.js"]:::lib
        AutonomyLib["autonomy.js"]:::lib
        Draft["draft-from-source.js"]:::lib
        YT["youtube-transcript.js"]:::lib
    end

    Radar --> SigAgg
    Radar --> Synth
    Strategy --> Playbooks
    Strategy --> Synth
    Queue --> ContentModel
    Calendar --> ContentModel
    Composer --> Synth
    Composer --> Playbooks
    Autonomy --> AutonomyLib
    Inputs --> Draft
    Inputs --> YT
    Analytics --> ContentModel

    %% ─── Intake gate decision ───────────────────
    Gate{"intakeLive?<br/>(autonomy.json + env)"}:::decision
    Synth --> Gate
    Gate -- "false (paused)" --> DryRun["dry-run drafts<br/>(not enqueued)"]:::sideeffect
    Gate -- "true (live)" --> Enqueue["enqueue to /queue"]:::sideeffect
    Enqueue --> ContentModel

    %% ─── Data store (JSON files) ────────────────
    subgraph Data["data/  (JSON state)"]
        direction TB
        DAuton["autonomy-state.json<br/>autonomy-heartbeat.json"]:::data
        DSig["signals.json<br/>radar-log.json"]:::data
        DStrat["strategy.json<br/>strategy-recommendations.json"]:::data
        DCal["calendar.json"]:::data
        DPlan["monthly-plan.json"]:::data
        DTopics["topics-checkins.json"]:::data
        DBlog["blog-posts.json"]:::data
        DActivity["agent-activity.json<br/>workflow-log.json<br/>workflow-status.json"]:::data
        DAcct["accounts.json"]:::data
    end

    AutonomyLib --> DAuton
    SigAgg --> DSig
    Synth --> DSig
    Strategy --> DStrat
    Calendar --> DCal
    Calendar --> DPlan
    Strategy --> DTopics
    Blog --> DBlog
    Queue --> DActivity
    Accounts --> DAcct

    %% ─── External services ──────────────────────
    subgraph Ext["External services"]
        direction TB
        Anthropic["Anthropic API<br/>(Claude — drafting + synthesis)"]:::ext
        Airtable["Airtable<br/>master base<br/>tblwQPWn5JUM3XqW1 · tblD5AeOgE8E6Pves"]:::ext
        RSS["RSS / signal sources"]:::ext
        YTApi["YouTube transcript"]:::ext
        Social["LinkedIn · X · Meta<br/>(OAuth + publish)"]:::ext
    end

    Synth --> Anthropic
    Draft --> Anthropic
    Composer --> Anthropic
    SigAgg --> RSS
    YT --> YTApi
    Queue --> Airtable
    Calendar --> Airtable
    Accounts --> Social
    Queue -->|POST :id/publish| Social

    %% ─── Hub writeback ──────────────────────────
    HubStatus["hub/outputs/company/marketing/status.json"]:::data
    Daily --> HubStatus

    %% ─── Classes ────────────────────────────────
    classDef trigger fill:#2b3a55,stroke:#7aa2f7,color:#fff;
    classDef script fill:#3b3b58,stroke:#bb9af7,color:#fff;
    classDef route fill:#1f4068,stroke:#7dcfff,color:#fff;
    classDef lib fill:#2d4a3e,stroke:#9ece6a,color:#fff;
    classDef data fill:#4a3d2a,stroke:#e0af68,color:#fff;
    classDef ext fill:#4a2d3a,stroke:#f7768e,color:#fff;
    classDef decision fill:#1a1a2e,stroke:#f7768e,color:#fff;
    classDef sideeffect fill:#2a2a3e,stroke:#cba6f7,color:#fff;
```

## Daily cron sequence

```mermaid
sequenceDiagram
    autonumber
    participant R as Render cron<br/>(13:00 UTC)
    participant D as run-daily.js
    participant A as marketing-agent-api
    participant L as lib/* (synthesis, signals)
    participant X as Anthropic / RSS / YT
    participant H as hub/outputs

    R->>D: invoke
    D->>A: GET /autonomy/status
    A-->>D: { intakeLive }
    D->>A: POST /radar/scan
    A->>L: aggregateDailySignals()
    L->>X: fetch RSS / sources
    X-->>L: items
    L-->>A: signals.json updated
    A-->>D: scan result
    D->>A: POST /radar/synthesize
    A->>L: synthesizeContentPack()
    L->>X: Claude (Anthropic)
    X-->>L: draft pack
    alt intakeLive == true
        L-->>A: enqueue to /queue
    else paused
        L-->>A: dry-run only
    end
    A-->>D: synth result
    opt Monday
        D->>A: POST /strategy/run
        A-->>D: weekly checkin
    end
    D->>A: POST /autonomy/heartbeat
    D->>H: write status.json
```

## Publish flow (per queue item)

```mermaid
flowchart LR
    Q["/queue item<br/>(draft)"]:::draft
    Edit["PATCH /queue/:id<br/>(human edits)"]:::edit
    Approve["POST /approvals/:id"]:::approve
    Pub["POST /queue/:id/publish"]:::publish
    Conn{"CONNECTOR_PUBLISHING_<br/>ENABLED?"}:::decision
    Live["LinkedIn / X / Meta"]:::ext
    Mark["mark queue published<br/>+ workflow-log.json"]:::data

    Q --> Edit --> Approve --> Pub --> Conn
    Conn -- yes --> Live --> Mark
    Conn -- no --> Mark

    classDef draft fill:#1f4068,stroke:#7dcfff,color:#fff;
    classDef edit fill:#3b3b58,stroke:#bb9af7,color:#fff;
    classDef approve fill:#2d4a3e,stroke:#9ece6a,color:#fff;
    classDef publish fill:#2b3a55,stroke:#7aa2f7,color:#fff;
    classDef ext fill:#4a2d3a,stroke:#f7768e,color:#fff;
    classDef data fill:#4a3d2a,stroke:#e0af68,color:#fff;
    classDef decision fill:#1a1a2e,stroke:#f7768e,color:#fff;
```

## Legend

| Color | Meaning |
|---|---|
| Blue | HTTP route / web trigger |
| Purple | Node script (cron / runner) |
| Green | `lib/` domain module |
| Tan | JSON data file in `data/` |
| Red | External service |
| Pink-outlined | Decision gate |
