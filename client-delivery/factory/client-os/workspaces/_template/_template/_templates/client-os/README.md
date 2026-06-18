# Client delivery tree template (`client-os/`)

This folder is the **canonical shape** of a **Client Workspace** delivery container: **zones → modules →
skills** (and later runner / eval / refine / compose / benchmark at module level).

**Rule:** Only the **client folder** (`clients/{client-id}/`) is a “workspace” in the architecture sense.
Everything inside `client-os/` is a **zone** or **module** — not a separate workspace. That keeps routing,
tokens, and context boundaries clean.

## Zones

| Zone | Purpose |
| ---- | ------- |
| `research-zone/` | Differentiation, market/niche, competitive analysis |
| `brand-zone/` | Strategy, guidelines, personality, visual identity, logo |
| `web-zone/` | Design guide, layout, site build |
| `systems-zone/` | CRM, lead capture, email, Field Flow, nurture, referral |
| `status-zone/` | KPIs, traffic, SEO, website monitoring, client-facing updates |

## Modules

Each module is a **directory** (e.g. `differentiation/`, `website-creation/`). Standard contents over time:

- `skills/` — markdown SOPs for agents
- `directives/` — optional; client-scoped directive snippets when needed
- `runner` / `eval` / `refine` — optional; when a module gets a deterministic factory loop

Empty modules use `skills/.gitkeep` until the first skill lands.

## Legacy note

Older docs referred to flat `client-os/research/`, `client-os/brand/`, etc. Those **map into** this tree:

- `research-zone/differentiation/` (was `research/`)
- `brand-zone/brand-strategy/` (was `brand/`)
- `web-zone/website-creation/` (was `website/`)
- `systems-zone/fieldflow|nurture|referral/`
