# Current state

Last updated: 2026-06-17 (marketing-site-root-port wrap). **origin/main HEAD = `ea42817`** (pushed, verified). Prior: `6c07744`.

## Priority

Product + ICP locked (5-pillar front office in CLAUDE.md). **Immediate revenue lever:** Jen approves the 5 outreach drafts in the Hub (hub.brandedandflow.com → Sales → Approval Queue). **Marketing site:** cream 7-system hero now lives in **canonical root `marketing-site/`** — committed `ea42817`, **live** at brandedandflow.com (Netlify deploy `6a334f17`, curl verified `sys-hero` on `/`).

## Last session

2026-06-17 (marketing-site-root-port — CLOSED): Jen corrected the path — the site lives at **`marketing-site/` next to `hub/`**, not `business-os/marketing/marketing-site/`. Ported the cream **SystemsHero + EditorialHome** stack (CSS, images, Netlify CLI link) into root `marketing-site/`. Nav/footer wired to real routes (`/systems`, `/how-it-works`, etc.). FlowRing hidden on cream homepage (no teal bleed). **Verified:** `npm run build` exit 0 (local + Netlify build). **Deployed:** `netlify deploy --prod --build` from root `marketing-site/` → deploy `6a334f17`; live HTML has `sys-hero`, `Seven agentic`. **Committed + pushed:** `ea42817`. 2 lessons appended locally; BF-Signal wrap mirror skipped (no write key in local `.env`). **Open:** seven-system homepage copy vs 5-pillar CLAUDE.md product lock; inner pages still dark editorial — not aligned to cream hero voice yet.

## Next action

1. **Jen:** hard refresh **https://www.brandedandflow.com** — confirm cream hero + dark systems band look right.
2. **Sales:** approve 5 drafts in Hub Approval Queue (hub.brandedandflow.com → Sales).
3. **Marketing (optional):** align inner pages (`/pricing`, `/systems`) to homepage voice, or resolve 7-system vs 5-pillar product story with Product Story Sync.

**Sales thread (Jen's clicks, then build):** Approval Queue has 5 clean drafted remodeler leads — approve from Hub. Speed-to-lead inbound live; Instantly webhook + `JEN_PHONE` still pending.

**Website thread (CLOSED — site is live from root):** git auto-build and CLI both target `marketing-site/` at repo root. Remaining non-blocking: (1) product-story alignment (7 systems on homepage vs 5-pillar lock), (2) inner-page copy pass, (3) marketing-directive "no public dollar figures" vs locked pricing.

## What's live (deployed services)

| Layer                | URL                                 | Notes                                                                                                   |
| -------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------- |
| BF-Signal            | `bf-context-stream.onrender.com`    | healthy; canonical for session_wraps + memory_nodes                                                     |
| MCP server           | `brandedflow.onrender.com`          | healthy, Docker                                                                                         |
| n8n                  | `n8n-automation-r6iy.onrender.com`  | hosted                                                                                                  |
| Sales agent API (US) | `sales-agent-api-usdl.onrender.com` | use this URL in hub env; legacy `sales-agent-api.onrender.com` dead                                     |
| Hub                  | `hub.brandedandflow.com`            | Netlify                                                                                                 |
| Hub engine (API)     | Render `brandedflow-hub-engine`     | rootDir = `hub/hub-api`                                                                                 |
| Marketing site       | `brandedandflow.com`                | **LIVE** — root `marketing-site/`, deploy `6a334f17`, git base dir `marketing-site` (matches CLAUDE.md) |

## Known follow-ups (persistent — not session-specific)

- BF-Signal memory wrapper: consolidate duplicate callers behind one client module.
- Seven-system homepage copy vs 5-pillar product lock in CLAUDE.md — needs Product Story Sync / Jen call.
- Hub dashboard WIP (uncommitted): TaskList, CommFeed, daily-dashboard changes not in `ea42817`.
- Brand DESIGN SPEC deletions in working tree — not committed; confirm intentional before touching.
