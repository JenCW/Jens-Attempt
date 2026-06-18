# Domain Docs

How the engineering skills should consume this repo's domain documentation.

## Before exploring, read these

- **`CONTEXT.md`** at the repo root — the shared glossary. Plus the per-room `CONTEXT.md` for the area you're in (see the layout below). Read each one relevant to the topic.
- **`docs/adr/`** — read ADRs that touch the area. In this repo's multi-context shape, also check `<room>/docs/adr/` for context-scoped decisions.

If any file doesn't exist, proceed silently. Don't flag absence; don't propose creating upfront. `/grill-with-docs` creates them lazily when terms or decisions actually get resolved.

## Multi-context layout (this repo)

```
/
├── CONTEXT.md                         ← shared glossary
├── docs/adr/                          ← system-wide decisions
├── business-os/
│   ├── CONTEXT.md
│   ├── sales/CONTEXT.md
│   ├── marketing/CONTEXT.md
│   ├── finance/CONTEXT.md
│   ├── operations/CONTEXT.md
│   └── administration/CONTEXT.md
├── hub/CONTEXT.md
├── clients/
│   ├── CONTEXT.md
│   └── <slug>/CONTEXT.md
└── client-delivery/
    ├── CONTEXT.md
    └── factory/CONTEXT.md
```

## Use the glossary's vocabulary

When output names a domain concept (issue title, refactor proposal, hypothesis, test name), use the term as defined in the relevant `CONTEXT.md`. Don't drift to synonyms the glossary explicitly avoids.

If the concept you need isn't in the glossary yet, that's a signal — either you're inventing language the project doesn't use (reconsider) or there's a real gap (note it for `/grill-with-docs`).

## Flag ADR conflicts

If your output contradicts an existing ADR, surface it explicitly rather than silently overriding:

> _Contradicts ADR-0007 — but worth reopening because…_
