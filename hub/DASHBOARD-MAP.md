# Hub — Daily Dashboard map

Open this file in any mermaid viewer (GitHub, VS Code mermaid preview, or paste into https://mermaid.live) to see it rendered.

```mermaid
graph TD
    HUB["🏠 Hub (hub/app)"]

    HUB --> NAV["Sidebar nav"]
    HUB --> DASH["Daily Dashboard (Today)"]

    %% ---------- Sidebar ----------
    NAV --> N1["Today"]
    NAV --> N2["Communications: Inbox / Calls / SMS / Drafts"]
    NAV --> N3["Tasks · All tasks"]
    NAV --> N4["Sales / Marketing / Clients / Money / Website"]

    %% ---------- Dashboard layout ----------
    DASH --> MSG["📨 Messages  (left, 2/3)"]
    DASH --> TODO["✅ To-dos  (right)"]
    DASH --> CAL["📅 Calendar week"]
    DASH --> EMR["Triaged emails + Receptionist log"]
    DASH --> MKT["Marketing card"]
    DASH --> SAL["Sales card"]

    %% ---------- Messages ----------
    MSG --> MSGsrc["reads /mission/comms"]
    MSGsrc --> AT_C[("Airtable · Comms table")]
    MSG --> MSGcat["category icons<br/>Action Needed / Awaiting Jen /<br/>Reply Drafted / Waiting / FYI /<br/>Personal / Junk / Done"]
    MSG --> MSGchan["channel icon: email · text · lead"]
    MSG --> MSGclick["click a message → Chief of Staff panel"]
    MSGclick --> COS

    %% ---------- To-dos ----------
    TODO --> TODOsrc["reads /mission/tasks"]
    TODOsrc --> AT_T[("Airtable · Tasks table")]
    TODO --> LANES["lanes: To do · Waiting · (Done collapsed)"]
    TODO --> CHK["check a card → PATCH /mission/tasks/:id"]
    CHK --> AT_T
    TODO --> TODOclick["click a card → Chief of Staff panel"]
    TODOclick --> COS

    %% ---------- Chief of Staff engine ----------
    COS["🧠 Chief of Staff panel<br/>(tell it what to do)"]
    COS --> ACT["POST /mission/act"]
    ACT --> CLAUDE["Claude (Haiku) — does the work,<br/>returns answer + 'Still need' line"]
    ACT -. "blocked: account out of credits" .-> CREDIT["⚠ top up Anthropic billing"]
    COS --> GATE["nothing sends / charges<br/>without your tap"]

    %% ---------- styling ----------
    classDef src fill:#0E0E0E,stroke:#21B9B2,color:#fff;
    classDef store fill:#1C1C1A,stroke:#C9A84C,color:#fff;
    classDef warn fill:#3a1414,stroke:#FF3B30,color:#fff;
    class MSGsrc,TODOsrc,ACT,CLAUDE src;
    class AT_C,AT_T store;
    class CREDIT warn;
```

## Plain-English version

- **Messages** (left) — one feed of email + text + lead, pulled from Airtable. Each has a colored icon for its type. Click one → the Chief of Staff panel.
- **To-dos** (right) — your real Airtable list, in lanes (To do / Waiting / Done). Check a card → it marks done in Airtable. Click a card → the Chief of Staff panel.
- **Chief of Staff panel** — you tell it what to do; it does the work and hands back an answer, never sending/charging without your tap. Currently blocked only because the Anthropic account is out of credits.
- **Below**: Calendar, Triaged emails + Receptionist log, Marketing, Sales.
