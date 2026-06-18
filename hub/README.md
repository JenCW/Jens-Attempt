# Hub — Company current status

**Location:** `hub/` at repo root. Not a workspace; not in the routing index.

**Purpose:** Shared status layer — company-wide current status. Readable by any agent for status lookup.

**Write rule:** A task may write to `hub/` only when:

1. A directive explicitly allows the hub update
2. The active contract includes `hub/` in `allowed_paths`
3. The task writes using the approved hub status schema

**Governance:** `hub/directives/hub-write.md` and `hub/schemas/hub-status-schema.md`.

**Hub UI app:** `hub/app/` — Vite + React + TypeScript frontend; deploys to
<https://hub.brandedandflow.com>.

**Hub API (canonical source):** `portals/hub-api/` — deployed host:
<https://brandedflow-hub-api.onrender.com>.

**Netlify:** set base directory to `hub/app` if building from repo.

**Hub skills (briefings / dispatch / reports):** `hub/skills/` — see `hub/skills/README.md`. Ephemeral outputs:
`hub/outputs/` (gitignored).
