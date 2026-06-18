# sales-agent-api — workflow

Lead lifecycle from raw signal to closed-won. Source: `lib/sales-model.js` `ALLOWED_TRANSITIONS`.

```mermaid
flowchart TD
    Start([Radar scan / signal ingest]) --> P0[prospected]
    P0 --> P1[enriched]
    P1 --> P2[scored]
    P2 --> P3[drafted]
    P3 --> P4[pending]
    P4 --> P5[approved-pending-send]
    P5 --> P6[sent]

    P6 --> R{Reply?}
    R -->|yes| P7[replied]
    R -->|bounce| TB[bounced]
    R -->|unsub| TU[unsubscribed]
    R -->|no reply| CL1[closed-lost]

    P7 --> P8[booked]
    P7 --> P9[proposal-sent]
    P8 --> P9
    P9 --> P10[signed]
    P10 --> P11[paid]
    P11 --> P12[onboarding]
    P12 --> CW[closed-won]

    P0 -.fast-path.-> P3
    P1 -.skip-score.-> P3

    P0 & P1 & P2 & P3 & P4 & P5 & P6 & P7 & P8 & P9 & P10 --> CL2[closed-lost]
    P0 & P1 & P2 & P3 & P4 & P5 & P6 & P7 & P8 --> DNC[do-not-contact]

    classDef active fill:#1e3a8a,stroke:#3b82f6,color:#fff
    classDef outreach fill:#7c2d12,stroke:#f97316,color:#fff
    classDef won fill:#065f46,stroke:#10b981,color:#fff
    classDef lost fill:#7f1d1d,stroke:#ef4444,color:#fff
    classDef gate fill:#581c87,stroke:#a855f7,color:#fff

    class P0,P1,P2 active
    class P3,P4,P5,P6,P7,P8 outreach
    class P9,P10,P11,P12,CW won
    class CL1,CL2,TB,TU,DNC lost
    class R gate
```

## Stages

| # | Stage | Meaning |
|---|---|---|
| 1 | `prospected` | Raw signal captured (radar scan, manual input) |
| 2 | `enriched` | Contact + firmographic data appended |
| 3 | `scored` | ICP fit score assigned |
| 4 | `drafted` | Outreach copy generated |
| 5 | `pending` | Awaiting Jen's review |
| 6 | `approved-pending-send` | Jen greenlit, queued for send |
| 7 | `sent` | Outbound delivered (Instantly / LinkedIn) |
| 8 | `replied` | Prospect responded |
| 9 | `booked` | Discovery call on calendar |
| 10 | `proposal-sent` | Proposal delivered |
| 11 | `signed` | Contract signed |
| 12 | `paid` | Deposit received |
| 13 | `onboarding` | Install kicked off |
| 14 | `closed-won` | Live install, retained |

## Terminal states

`closed-won`, `closed-lost`, `unsubscribed`, `bounced`, `do-not-contact` — no transitions out.

## Approval gates

- **drafted → pending → approved-pending-send**: Jen reviews every outbound (Rule 03 + Rule 08).
- **replied**: human-in-loop classification via `lib/reply-classifier.js`.
- **proposal-sent**: Jen sends, never agent.

## Surfaces

- **Pipeline source**: `data/prospects.json`, `data/leads.json`
- **API endpoints**: `POST /queue/generate` (draft), `PATCH /queue/:id` (review), `POST /queue/:id/send` (send), `POST /replies/intake` (reply), `PATCH /leads/:id/stage` (advance)
- **Cron**: 7am Pacific (sales agent loop)
